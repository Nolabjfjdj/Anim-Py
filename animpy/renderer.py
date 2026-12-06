import json
import shutil
import subprocess
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw

from animpy.characters import draw_character, DEFAULT_CHARACTER
from animpy.scenes import draw_school_background


WIDTH = 1080
HEIGHT = 1920
FPS = 24


def _render_frame(scenario, frame_index, duration, background):
    t = frame_index / FPS
    frame = background.copy()
    draw = ImageDraw.Draw(frame)

    characters = scenario.get("characters", [])
    count = max(1, len(characters))
    spacing = WIDTH / (count + 1)

    for index, character in enumerate(characters):
        start_x = character.get("x", int(spacing * (index + 1)))
        movement = character.get("movement", "idle")
        pose = "walk" if movement == "walk" else "idle"
        talking = character.get("talking", False)
        emotion = character.get("emotion", "neutral")
        x = start_x + (t * 42 if pose == "walk" else 0)
        draw_character(draw, x, int(HEIGHT * 0.82), character, t,
                       pose=pose, emotion=emotion, talking=talking, scale=1.65)

    caption = scenario.get("caption", "")
    if caption:
        box = (65, 90, WIDTH-65, 230)
        draw.rounded_rectangle(box, radius=28, fill="#FFF9F0", outline="#29233D", width=5)
        draw.text((WIDTH//2, 160), caption, anchor="mm", fill="#29233D",
                  stroke_width=0)

    return frame


def render_scenario(scenario_path: Path, output_path: Path):
    scenario_path = Path(scenario_path)
    output_path = Path(output_path)
    data = json.loads(scenario_path.read_text(encoding="utf-8"))

    duration = float(data.get("duration", 5))
    if duration <= 0 or duration > 120:
        raise ValueError("La durée doit être comprise entre 0 et 120 secondes.")

    if not shutil.which("ffmpeg"):
        raise RuntimeError("FFmpeg est introuvable. Installe FFmpeg pour exporter la vidéo.")

    output_path.parent.mkdir(parents=True, exist_ok=True)
    background = draw_school_background((WIDTH, HEIGHT))

    with tempfile.TemporaryDirectory(prefix="animpy-") as temp_dir:
        temp_path = Path(temp_dir)
        for frame_index in range(int(duration * FPS)):
            frame = _render_frame(data, frame_index, duration, background)
            frame.save(temp_path / f"frame_{frame_index:06d}.png", optimize=False)

        command = [
            "ffmpeg", "-y", "-loglevel", "error",
            "-framerate", str(FPS),
            "-i", str(temp_path / "frame_%06d.png"),
            "-c:v", "libx264", "-pix_fmt", "yuv420p",
            "-movflags", "+faststart",
            str(output_path),
        ]
        subprocess.run(command, check=True)

    return output_path
