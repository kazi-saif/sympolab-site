import base64
import json
import re
import shutil
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent
OUTPUT = ROOT / "dist"
PUBLIC_FILES = (
    "index.html", "app.js", "style.css", "content.json", "sympolab_logo.jpg",
    "admin.html", "admin.js", "admin.css",
)


def validate(content):
    if not isinstance(content, dict):
        raise ValueError("content.json must contain a JSON object")
    for key in ("company", "hero", "intro", "about"):
        if not isinstance(content.get(key), dict):
            raise ValueError(f"content.json needs a '{key}' object")
    if not isinstance(content["company"].get("email"), str) or not content["company"]["email"].strip():
        raise ValueError("company.email is required")
    if not isinstance(content.get("services"), list) or not content["services"]:
        raise ValueError("Add at least one service")
    for index, service in enumerate(content["services"], 1):
        if (not isinstance(service, dict)
                or not isinstance(service.get("title"), str) or not service["title"].strip()
                or not isinstance(service.get("description"), str) or not service["description"].strip()):
            raise ValueError(f"Service {index} needs a title and description")
    projects = content.get("projects", [])
    if not isinstance(projects, list):
        raise ValueError("projects must be a list")
    if any(not isinstance(project, dict) for project in projects):
        raise ValueError("Each project must be an object")
    numbers = [str(project.get("number", "")).strip() for project in projects]
    if any(not number for number in numbers) or len(numbers) != len(set(numbers)):
        raise ValueError("Every project needs a unique number")
    for project in projects:
        if (not isinstance(project.get("name"), str) or not project["name"].strip()
                or not isinstance(project.get("description"), str) or not project["description"].strip()):
            raise ValueError(f"Project {project.get('number')} needs a name and description")
        if not project.get("image"):
            raise ValueError(f"Project {project.get('number')} needs an image")
        image = project["image"]
        if not isinstance(image, str):
            raise ValueError(f"Project {project.get('number')} image must be a string")
        if not re.match(r"^data:image/(?:jpeg|jpg|png|webp);base64,", image, re.IGNORECASE):
            parsed_image = urlparse(image)
            if parsed_image.scheme not in ("", "http", "https"):
                raise ValueError(f"Project {project.get('number')} image path uses an unsupported URL scheme")
        demo = project.get("demo", "")
        if not isinstance(demo, str):
            raise ValueError(f"Project {project.get('number')} URL must be text")
        demo = demo.strip()
        if demo and urlparse(demo).scheme not in ("http", "https"):
            raise ValueError(f"Project {project.get('number')} URL must use http or https")
    process = content.get("process", [])
    if not isinstance(process, list):
        raise ValueError("process must be a list")
    for index, step in enumerate(process, 1):
        if (not isinstance(step, dict)
                or not isinstance(step.get("title"), str) or not step["title"].strip()
                or not isinstance(step.get("description"), str) or not step["description"].strip()):
            raise ValueError(f"Process step {index} needs a title and description")


def safe_slug(value):
    slug = re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")
    return slug[:48] or "project"


def externalize_image(image, project, index):
    if not isinstance(image, str):
        return image
    match = re.fullmatch(r"data:image/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=\s]+)", image, re.IGNORECASE)
    if match:
        extension = "jpg" if match.group(1).lower() in ("jpeg", "jpg") else match.group(1).lower()
        try:
            data = base64.b64decode(re.sub(r"\s+", "", match.group(2)), validate=True)
        except ValueError as error:
            raise ValueError(f"Project {project.get('number')} has an invalid embedded image") from error
        relative = Path("images") / "projects" / f"project-{safe_slug(str(project.get('number', index + 1)))}-{safe_slug(project.get('name', 'project'))}.{extension}"
        target = OUTPUT / relative
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)
        return "./" + relative.as_posix()
    if image.startswith(("https://", "http://")):
        return image
    source = (ROOT / image.removeprefix("./")).resolve()
    if ROOT not in source.parents or not source.is_file():
        raise ValueError(f"Project {project.get('number')} image file was not found: {image}")
    relative = source.relative_to(ROOT)
    target = OUTPUT / relative
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(source, target)
    return "./" + relative.as_posix()


def main():
    content = json.loads((ROOT / "content.json").read_text(encoding="utf-8"))
    validate(content)
    if OUTPUT.exists():
        shutil.rmtree(OUTPUT)
    OUTPUT.mkdir(parents=True)
    for filename in PUBLIC_FILES:
        copy = ROOT / filename
        if not copy.is_file():
            raise FileNotFoundError(f"Required site file is missing: {filename}")
        shutil.copy2(copy, OUTPUT / filename)

    for index, project in enumerate(content.get("projects", [])):
        project["image"] = externalize_image(project["image"], project, index)
    (OUTPUT / "content.json").write_text(json.dumps(content, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Built {len(PUBLIC_FILES)} site files and externalized {len(content.get('projects', []))} project images to {OUTPUT}")


if __name__ == "__main__":
    main()
