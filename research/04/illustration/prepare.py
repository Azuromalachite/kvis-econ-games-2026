"""Create an authorized private Colab input ZIP from pinned original Git blobs.
Run from repository root with Python 3. No external dependencies or GPU.
"""
import argparse
import hashlib
import json
import pathlib
import struct
import subprocess
import zipfile

HERE = pathlib.Path(__file__).resolve().parent

def git_blob(data):
    return hashlib.sha1(b"blob " + str(len(data)).encode() + b"\0" + data).hexdigest()

def png_info(data):
    if data[:8] != b"\x89PNG\r\n\x1a\n":
        raise ValueError("not PNG")
    p, chunks, size = 8, [], None
    while p + 12 <= len(data):
        n = struct.unpack_from(">I", data, p)[0]
        t = data[p+4:p+8]
        if p + 12 + n > len(data):
            raise ValueError("truncated PNG")
        payload = data[p+8:p+8+n]
        if t == b"IHDR":
            size = struct.unpack_from(">II", payload)
        chunks.append(t.decode("ascii"))
        p += n + 12
        if t == b"IEND":
            break
    if p != len(data) or chunks[-1:] != ["IEND"] or size is None:
        raise ValueError("invalid PNG framing")
    return size, chunks

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--output", required=True, type=pathlib.Path)
    ap.add_argument("--authorized", action="store_true", help="confirm permission to package references for private research; cloud upload requires separate confirmation")
    args = ap.parse_args()
    if not args.authorized:
        ap.error("Contributor permission must be confirmed first.")
    cfg_bytes = (HERE / "benchmark-config.json").read_bytes().replace(b"\r\n", b"\n")
    cfg = json.loads(cfg_bytes)
    print("Config LF Git blob:", git_blob(cfg_bytes))
    root = pathlib.Path(subprocess.check_output(["git", "rev-parse", "--show-toplevel"], cwd=HERE, text=True, encoding="utf-8").strip()).resolve()
    out = args.output.expanduser().resolve()
    if out.is_relative_to(root):
        ap.error("Keep source bundle outside the repository.")
    out.parent.mkdir(parents=True, exist_ok=True)
    inputs = []
    for row in cfg["sheets"]:
        data = subprocess.check_output(["git", "show", cfg["source_commit"] + ":" + row["path"]], cwd=root)
        if git_blob(data) != row["blob"]:
            raise ValueError("source blob mismatch: " + row["path"])
        size, chunks = png_info(data)
        if size != (row["width"], row["height"]) or "caBX" not in chunks:
            raise ValueError("unexpected original sheet")
        inputs.append((f"act-{row['act']}.png", data))
        print(row["path"], size, hashlib.sha256(data).hexdigest(), chunks)
    with zipfile.ZipFile(out, "x", compression=zipfile.ZIP_DEFLATED) as z:
        z.writestr("benchmark-config.json", cfg_bytes)
        for name, data in inputs:
            z.writestr(name, data)
    print("Private input bundle:", out)

if __name__ == "__main__":
    main()
