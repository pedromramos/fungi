#!/usr/bin/env python3
"""
fungi-agent — Node agent para a rede Fungi
Primeira execução: ./fungi-agent  (wizard interativo)
Execuções seguintes: ./fungi-agent  (usa fungi.config.json)
"""

import os
import sys
import json
import time
import shutil
import signal
import base64
import hashlib
import textwrap
import mimetypes
import subprocess
import traceback
from pathlib import Path
from datetime import datetime

AGENT_VERSION = "0.1.0"
PUBKEY_URL    = "https://fungi.app/fungi-pubkey.asc"
VERSION_URL   = "https://fungi.app/releases/latest/version.json"

def check_update():
    """Avisa se há versão mais nova disponível (não bloqueia)."""
    try:
        import httpx
        r = httpx.get(VERSION_URL, timeout=3)
        if r.status_code == 200:
            latest = r.json().get("version", AGENT_VERSION)
            if latest != AGENT_VERSION:
                print(f"⚠️  Nova versão disponível: v{latest} (você tem v{AGENT_VERSION})")
                print(f"   Baixe em: https://fungi.app/download\n")
    except Exception:
        pass  # offline ou servidor fora — não bloqueia

def verify_checksum(binary_path: Path) -> bool:
    """
    Verifica o SHA256 do binário atual contra checksums.sha256 no mesmo dir.
    Retorna True se válido ou se não houver arquivo de checksums.
    """
    checksum_file = binary_path.parent / "checksums.sha256"
    if not checksum_file.exists():
        return True  # sem arquivo de verificação, passa

    sha = hashlib.sha256(binary_path.read_bytes()).hexdigest()
    for line in checksum_file.read_text().splitlines():
        parts = line.strip().split()
        if len(parts) == 2 and parts[1] == binary_path.name:
            if parts[0] == sha:
                return True
            else:
                print(f"❌ FALHA DE INTEGRIDADE: hash do binário não confere!")
                print(f"   Esperado: {parts[0]}")
                print(f"   Obtido:   {sha}")
                print(f"   Baixe novamente em https://fungi.app/download")
                return False
    return True  # binário não listado nos checksums, passa

try:
    from supabase import create_client, Client
except ImportError:
    print("❌ Dependência não encontrada. Instale: pip install supabase httpx")
    sys.exit(1)

# ─── Caminhos de config ────────────────────────────────────────────────────────

CONFIG_PATHS = [
    Path("fungi.config.json"),                          # diretório atual
    Path.home() / ".fungi" / "config.json",             # home do usuário
    Path(sys.executable).parent / "fungi.config.json",  # ao lado do binário
]

HEARTBEAT_INTERVAL = 30
JOB_POLL_INTERVAL  = 3
JOB_TIMEOUT        = 120

# ─── Config ───────────────────────────────────────────────────────────────────

def find_config() -> Path | None:
    for p in CONFIG_PATHS:
        if p.exists():
            return p
    return None

def load_config(path: Path) -> dict:
    with open(path) as f:
        return json.load(f)

def save_config(cfg: dict, path: Path):
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, "w") as f:
        json.dump(cfg, f, indent=2)
    print(f"✅ Configuração salva em {path}")

def config_from_setup_code(code: str) -> dict:
    """Decodifica o setup code gerado pelo dashboard (base64 JSON)."""
    try:
        raw = base64.b64decode(code.strip()).decode()
        return json.loads(raw)
    except Exception:
        raise ValueError("Setup code inválido. Gere um novo no dashboard.")

# ─── Wizard de primeira execução ──────────────────────────────────────────────

BANNER = """
╔═══════════════════════════════════════╗
║   🍄  Fungi Node Agent — Setup        ║
╚═══════════════════════════════════════╝

Conecte este dispositivo à rede Fungi.
"""

def run_wizard() -> dict:
    print(BANNER)
    print("Você tem um setup code do dashboard? (recomendado)")
    print("  Acesse fungi.app → seu node → 'Copiar setup code'\n")

    choice = input("Tem um setup code? [s/N]: ").strip().lower()

    if choice == "s":
        code = input("Cole o setup code aqui: ").strip()
        cfg = config_from_setup_code(code)
        print("\n✅ Setup code decodificado com sucesso!")
        return cfg

    # Entrada manual
    print("\nVamos configurar manualmente.\n")
    print("Acesse fungi.app → Dashboard → seu node para encontrar os valores.\n")

    cfg = {}
    cfg["supabase_url"]         = input("Supabase URL: ").strip()
    cfg["supabase_service_key"] = input("Supabase Service Key: ").strip()
    cfg["node_id"]              = input("Node ID: ").strip()
    cfg["cluster_id"]           = input("Cluster ID: ").strip()

    ollama = input("URL do Ollama [Enter para padrão localhost:11434]: ").strip()
    cfg["ollama_url"] = ollama or "http://localhost:11434"

    return cfg

def setup_and_save() -> dict:
    cfg = run_wizard()

    print("\nOnde salvar a configuração?")
    print(f"  1) {CONFIG_PATHS[0]}  (diretório atual)")
    print(f"  2) {CONFIG_PATHS[1]}  (pasta do usuário — recomendado)")

    choice = input("\nEscolha [1/2, padrão=2]: ").strip()
    save_path = CONFIG_PATHS[0] if choice == "1" else CONFIG_PATHS[1]

    save_config(cfg, save_path)
    return cfg

# ─── Capabilities ─────────────────────────────────────────────────────────────

def detect_capabilities(ollama_url: str) -> dict:
    caps = {"python": True, "llm": False, "pytorch": False, "gpu": False, "file_processing": True}

    try:
        import httpx
        r = httpx.get(f"{ollama_url}/api/tags", timeout=2)
        caps["llm"] = r.status_code == 200
    except Exception:
        pass

    try:
        import torch
        caps["pytorch"] = True
        caps["gpu"] = torch.cuda.is_available()
    except ImportError:
        pass

    return caps

# ─── Executores ───────────────────────────────────────────────────────────────

def run_python_job(code: str, input_data: dict, job_env: dict = None) -> dict:
    wrapper = textwrap.dedent(f"""
import json, sys

{code}

input_data = {json.dumps(input_data)}
try:
    result = run(input_data)
    print(json.dumps({{"ok": True, "output": result}}))
except Exception as e:
    print(json.dumps({{"ok": False, "error": str(e)}}))
""")
    env = job_env if job_env else {**os.environ, "PYTHONPATH": ""}
    proc = subprocess.run(
        [sys.executable, "-c", wrapper],
        capture_output=True, text=True,
        timeout=JOB_TIMEOUT, env=env
    )
    if proc.returncode != 0 and not proc.stdout:
        raise RuntimeError(proc.stderr[:500])
    result = json.loads(proc.stdout.strip())
    if not result["ok"]:
        raise RuntimeError(result["error"])
    return result["output"]

def run_llm_job(input_data: dict, ollama_url: str) -> dict:
    import httpx
    model  = input_data.get("model", "tinyllama")
    prompt = input_data.get("prompt", "")
    r = httpx.post(
        f"{ollama_url}/api/generate",
        json={"model": model, "prompt": prompt, "stream": False},
        timeout=JOB_TIMEOUT
    )
    r.raise_for_status()
    return {"response": r.json()["response"], "model": model}

def run_pytorch_job(code: str, input_data: dict, job_env: dict = None) -> dict:
    return run_python_job(code, input_data, job_env)

# ─── Agent ────────────────────────────────────────────────────────────────────

class FungiAgent:
    def __init__(self, cfg: dict):
        url = cfg.get("supabase_url", "")
        key = cfg.get("supabase_service_key", "")
        if not url or not key:
            print("❌ supabase_url e supabase_service_key são obrigatórios no config.")
            sys.exit(1)

        self.node_id    = cfg["node_id"]
        self.cluster_id = cfg["cluster_id"]
        self.ollama_url = cfg.get("ollama_url", "http://localhost:11434")
        self.sb: Client = create_client(url, key)
        self.running    = True
        self.caps       = detect_capabilities(self.ollama_url)

        signal.signal(signal.SIGINT,  self._shutdown)
        signal.signal(signal.SIGTERM, self._shutdown)

    def _shutdown(self, *_):
        print("\n🍄 Encerrando...")
        self.running = False
        self._set_status("offline")

    def _set_status(self, status: str):
        self.sb.table("nodes").update({
            "status":       status,
            "last_seen":    datetime.utcnow().isoformat(),
            "capabilities": self.caps,
        }).eq("id", self.node_id).execute()

    def heartbeat(self):
        self._set_status("online")

    def fetch_pending_job(self):
        res = self.sb.table("jobs")\
            .select("*, applications(runtime, code)")\
            .eq("cluster_id", self.cluster_id)\
            .eq("status", "pending")\
            .is_("node_id", "null")\
            .order("created_at")\
            .limit(1)\
            .execute()
        if not res.data:
            return None
        job = res.data[0]
        runtime = job["applications"]["runtime"]
        if not self.caps.get(runtime, self.caps.get("python")):
            return None
        return job

    def claim_job(self, job_id: str) -> bool:
        res = self.sb.table("jobs").update({
            "node_id":    self.node_id,
            "status":     "running",
            "started_at": datetime.utcnow().isoformat(),
        }).eq("id", job_id).eq("status", "pending").is_("node_id", "null").execute()
        return len(res.data) > 0

    def complete_job(self, job_id: str, output: dict):
        self.sb.table("jobs").update({
            "status":       "done",
            "output":       output,
            "completed_at": datetime.utcnow().isoformat(),
        }).eq("id", job_id).execute()

    def fail_job(self, job_id: str, error: str, retry: bool = False):
        self.sb.table("jobs").update({
            "status":       "pending" if retry else "failed",
            "node_id":      None      if retry else self.node_id,
            "error":        error[:1000],
            "completed_at": datetime.utcnow().isoformat(),
        }).eq("id", job_id).execute()

    def download_job_inputs(self, job_id: str, input_data: dict) -> dict:
        work_dir = Path(f"/tmp/fungi_job_{job_id}")
        modified = dict(input_data)
        for key, value in input_data.items():
            if not (isinstance(value, str) and value.startswith("job-inputs/")):
                continue
            work_dir.mkdir(parents=True, exist_ok=True)
            path_in_bucket = value.removeprefix("job-inputs/")
            filename   = Path(path_in_bucket).name
            local_path = work_dir / filename
            try:
                data = self.sb.storage.from_("job-inputs").download(path_in_bucket)
            except Exception as e:
                raise RuntimeError(f"Falha ao baixar '{path_in_bucket}': {e}")
            local_path.write_bytes(data)
            modified[key] = str(local_path)
            print(f"   ⬇ {filename} → {local_path}")
        return modified

    def upload_job_output_file(self, job_id: str, file_path: str) -> str:
        fp = Path(file_path)
        ct, _ = mimetypes.guess_type(fp.name)
        bucket_path = f"{job_id}/{fp.name}"
        self.sb.storage.from_("job-outputs").upload(
            bucket_path, fp.read_bytes(), {"content-type": ct or "application/octet-stream"}
        )
        result = self.sb.storage.from_("job-outputs").create_signed_url(bucket_path, 604800)
        return result["signedURL"]

    def cleanup_job_dir(self, job_id: str):
        shutil.rmtree(f"/tmp/fungi_job_{job_id}", ignore_errors=True)

    def process_job(self, job: dict):
        app      = job["applications"]
        runtime  = app["runtime"]
        code     = app["code"]
        input_data = job.get("input", {})
        job_id   = job["id"]

        print(f"⚡ Job {job_id[:8]}... (runtime={runtime})")
        self._set_status("busy")

        try:
            input_data = self.download_job_inputs(job_id, input_data)
            job_env    = {**os.environ, "JOB_WORK_DIR": f"/tmp/fungi_job_{job_id}"}

            if runtime == "llm":
                output = run_llm_job(input_data, self.ollama_url)
            elif runtime == "pytorch":
                output = run_pytorch_job(code, input_data, job_env)
            else:
                output = run_python_job(code, input_data, job_env)

            if isinstance(output, dict) and "output_file" in output:
                fp = output.pop("output_file")
                if os.path.exists(fp):
                    output["download_url"] = self.upload_job_output_file(job_id, fp)

            self.complete_job(job_id, output)
            print(f"✅ Job {job_id[:8]} concluído")

        except subprocess.TimeoutExpired:
            self.fail_job(job_id, "Timeout — job demorou demais", retry=True)
            print(f"⏱ Job {job_id[:8]} timeout — devolvido para a fila")
        except Exception as e:
            self.fail_job(job_id, str(e))
            print(f"❌ Job {job_id[:8]} falhou: {e}")
        finally:
            self.cleanup_job_dir(job_id)
            self._set_status("online")

    def run(self):
        print(f"\n🍄 Fungi Agent iniciado")
        print(f"   Node:    {self.node_id}")
        print(f"   Cluster: {self.cluster_id}")
        print(f"   Caps:    {self.caps}\n")
        self.heartbeat()
        print("✅ Online. Aguardando jobs...\n")

        last_heartbeat = time.time()
        while self.running:
            now = time.time()
            if now - last_heartbeat >= HEARTBEAT_INTERVAL:
                self.heartbeat()
                last_heartbeat = now

            job = self.fetch_pending_job()
            if job and self.claim_job(job["id"]):
                self.process_job(job)
            else:
                time.sleep(JOB_POLL_INTERVAL)

        print("🍄 Agent encerrado.")

# ─── Entry point ──────────────────────────────────────────────────────────────

if __name__ == "__main__":
    # Verifica integridade do binário (se houver checksums.sha256 ao lado)
    binary = Path(sys.executable if getattr(sys, 'frozen', False) else __file__).resolve()
    if not verify_checksum(binary):
        sys.exit(1)

    # Verifica se há update disponível (não bloqueia)
    check_update()

    # Suporte a --setup-code via argumento (para scripts de instalação)
    setup_code = None
    if len(sys.argv) == 3 and sys.argv[1] == "--setup-code":
        setup_code = sys.argv[2]

    # 1. Tenta carregar config existente
    config_path = find_config()

    if setup_code:
        # Instalação via setup code (ex: curl | bash passa o código)
        cfg = config_from_setup_code(setup_code)
        save_config(cfg, CONFIG_PATHS[1])
    elif config_path:
        cfg = load_config(config_path)
        print(f"🍄 Config carregada: {config_path}")
    else:
        # Primeira execução — wizard interativo
        cfg = setup_and_save()

    agent = FungiAgent(cfg)
    agent.run()
