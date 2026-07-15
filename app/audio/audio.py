import ffmpeg
from pathlib import Path


def extract_audio(video_path: str):

    audio_path = Path(video_path).with_suffix(".wav")

    (
        ffmpeg
        .input(video_path)
        .output(str(audio_path), ac=1, ar=16000)
        .overwrite_output()
        .run(quiet=True)
    )

    return str(audio_path)