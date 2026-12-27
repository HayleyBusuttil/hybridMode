import json
from pathlib import Path
from datasets import load_dataset

# CHANGE THIS if your recreated React project has a different folder name
PROJECT_FOLDER = Path(r"C:\School\Artifact\mode")

STYLES_FILE = PROJECT_FOLDER / "src" / "data" / "styles.json"
OUTPUT_FOLDER = PROJECT_FOLDER / "public" / "images"

OUTPUT_FOLDER.mkdir(parents=True, exist_ok=True)

# Load the IDs already used by your shop
with open(STYLES_FILE, "r", encoding="utf-8") as f:
    styles = json.load(f)

wanted_ids = {int(item["id"]) for item in styles}

print(f"Need {len(wanted_ids)} images.")

# Stream dataset so we don't download the whole thing
dataset = load_dataset(
    "PestoRosso/lamoda-fashion-product-images",
    split="train",
    streaming=True
)

found = 0

for item in dataset:
    product_id = int(item["id"])

    if product_id not in wanted_ids:
        continue

    output_path = OUTPUT_FOLDER / f"{product_id}.jpg"

    # Skip images already downloaded
    if output_path.exists():
        print(f"Already exists: {product_id}")
        found += 1
        wanted_ids.remove(product_id)

        if not wanted_ids:
            break

        continue

    image = item["image"]

    # Convert to RGB to guarantee JPG compatibility
    if image.mode != "RGB":
        image = image.convert("RGB")

    image.save(output_path, "JPEG", quality=95)

    found += 1
    wanted_ids.remove(product_id)

    print(f"Saved {found}: {product_id}.jpg")

    if not wanted_ids:
        break

print()
print(f"Finished. Saved/found: {found}")

if wanted_ids:
    print(f"Missing {len(wanted_ids)} IDs:")
    print(sorted(wanted_ids))
else:
    print("All images found.")