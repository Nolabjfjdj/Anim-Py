from dataclasses import dataclass
import math


@dataclass(frozen=True)
class Pose:
    lift: float
    squash: float
    tail_angle: float
    blink: bool


def pose_at(time_seconds):
    phase = 2 * math.pi * 1.25 * time_seconds
    bounce = (1 - math.cos(phase)) / 2
    return Pose(
        lift=12 * bounce,
        squash=1 + 0.018 * math.cos(phase),
        tail_angle=math.sin(phase - 0.7) * 5,
        blink=(time_seconds % 3.7) < 0.11,
    )
