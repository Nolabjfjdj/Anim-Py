import json
import shutil
import subprocess
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

from animpy.characters import draw_character
from animpy.scenes import draw_background


WIDTH = 1080
HEIGHT = 1920
FPS = 24


def _font(size):
    for name in ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
                 "/usr/share/fonts/truetype/liberation2/LiberationSans-Bold.ttf"):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default()


def _draw_caption(frame, text, subtitle=""):
    if not text and not subtitle:
        return
    draw = ImageDraw.Draw(frame)
    font = _font(32)
    subfont = _font(24)
    box = (65, 75, WIDTH-65, 190 if subtitle else 155)
    draw.rounded_rectangle(box, radius=28, fill="#FFF9F5", outline="#4A268C", width=5)
    if text:
        draw.text((WIDTH//2, 112 if subtitle else 115), text, anchor="mm",
                  fill="#6426B8", font=font, stroke_width=0)
    if subtitle:
        draw.text((WIDTH//2, 158), subtitle, anchor="mm",
                  fill="#6426B8", font=subfont)


def _render_frame(scenario, frame_index, duration, background):
    t = frame_index / FPS
    frame = background.convert("RGBA")
    characters = scenario.get("characters", [])
    for index, character in enumerate(characters):
        start_x = float(character.get("x", WIDTH*(index+1)/(len(characters)+1)))
        movement = character.get("movement", "idle")
        speed = float(character.get("speed", 42))
        if movement == "walk":
            x = start_x + math_sin(t*7.5)*speed*t
        elif movement == "approach":
            x = start_x + math_sin(t*2.2)*min(75,t*speed)
        else:
            x = start_x
        pose = movement
        emotion = character.get("emotion", "neutral")
        talking = character.get("talking", False)
        # Per-character animation can be switched on at a chosen time.
        if character.get("talk_from") is not None:
            talking = t >= float(character["talk_from"])
        draw_character(ImageDraw.Draw(frame), x,
                       int(character.get("feet_y", HEIGHT*.82)),
                       character, t, pose=pose, emotion=emotion,
                       talking=talking, scale=float(character.get("scale", 1.75)))
    _draw_caption(frame, scenario.get("caption", ""), scenario.get("subtitle", ""))
    return frame


def math_sin(value):
    import math
    return math.sin(value)


def render_scenario(scenario_path: Path, output_path: Path):
    scenario_path = Path(scenario_path)
    output_path = Path(output_path)
    data = json.loads(scenario_path.read_text(encoding="utf-8"))
    duration = float(data.get("duration", 5))
    if duration <= 0 or duration > 120:
        raise ValueError("La durée doit être comprise entre 0 et 120 secondes.")
    if not shutil.which("ffmpeg"):
        raise RuntimeError("FFmpeg est introuvable. Installe FFmpeg pour exporter la vidéo.")

    scene_name = data.get("scene", "elevator")
    background = draw_background(scene_name, (WIDTH, HEIGHT))
    output_path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="animpy-") as temp_dir:
        temp_path = Path(temp_dir)
        for frame_index in range(int(duration * FPS)):
            frame = _render_frame(data, frame_index, duration, background)
            frame.convert("RGB").save(temp_path / f"frame_{frame_index:06d}.jpg", quality=94, subsampling=0)
        command = [
            "ffmpeg", "-y", "-loglevel", "error",
            "-framerate", str(FPS),
            "-i", str(temp_path / "frame_%06d.jpg"),
            "-c:v", "libx264", "-preset", "medium", "-crf", "18",
            "-pix_fmt", "yuv420p", "-movflags", "+faststart",
            str(output_path),
        ]
        subprocess.run(command, check=True)
    return output_path
