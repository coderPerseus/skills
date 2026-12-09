"""豆包语音合成 (Volcengine seed-tts V3, HTTP 单向流式)。
用法: python tts_doubao.py "文本" out.mp3 [speech_rate]
凭据从环境变量 VOLC_TTS_* 读取。"""
import base64, json, os, sys, uuid, urllib.request

URL = "https://openspeech.bytedance.com/api/v3/tts/unidirectional"

def synth(text, out, speech_rate=0, fmt="mp3", sr=24000, extra=None):
    body = {
        "user": {"uid": "agent-memory-video"},
        "req_params": {
            "text": text,
            "speaker": os.environ["VOLC_TTS_VOICE"],
            "audio_params": {"format": fmt, "sample_rate": sr, "speech_rate": speech_rate},
        },
    }
    if extra:
        body["req_params"].update(extra)
    headers = {
        "Content-Type": "application/json",
        "X-Api-Resource-Id": os.environ.get("VOLC_TTS_RESOURCE_ID", "seed-tts-2.0"),
        "X-Api-Request-Id": str(uuid.uuid4()),
    }
    if os.environ.get("VOLC_TTS_API_KEY"):  # new console: a single API Key replaces App ID + Access Token
        headers["X-Api-Key"] = os.environ["VOLC_TTS_API_KEY"]
    else:
        headers["X-Api-App-Id"] = os.environ["VOLC_TTS_APP_ID"]
        headers["X-Api-Access-Key"] = os.environ["VOLC_TTS_ACCESS_TOKEN"]
    req = urllib.request.Request(URL, data=json.dumps(body).encode(), method="POST", headers=headers)
    audio = bytearray()
    with urllib.request.urlopen(req, timeout=120) as r:
        buf = r.read().decode("utf-8")
    dec = json.JSONDecoder(); i = 0; last = None
    while i < len(buf):
        while i < len(buf) and buf[i] in " \r\n\t": i += 1
        if i >= len(buf): break
        obj, i = dec.raw_decode(buf, i); last = obj
        if obj.get("data"): audio += base64.b64decode(obj["data"])
        elif obj.get("code", 0) not in (0, 20000000):
            raise RuntimeError(f"TTS error: {obj}")
    if not audio:
        raise RuntimeError(f"no audio, last={last}")
    with open(out, "wb") as f: f.write(audio)
    return len(audio)

if __name__ == "__main__":
    rate = int(sys.argv[3]) if len(sys.argv) > 3 else 0
    print(synth(sys.argv[1], sys.argv[2], rate))
