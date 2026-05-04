import sys
import subprocess
import os

def install_and_import():
    try:
        import rembg
        from PIL import Image
    except ImportError:
        print("Installing rembg and Pillow...")
        subprocess.check_call([sys.executable, '-m', 'pip', 'install', 'rembg', 'Pillow', 'onnxruntime'])
        import rembg
        from PIL import Image
    return rembg, Image

def process():
    rembg, Image = install_and_import()
    
    input_path = "premium-logo.png"
    output_path = "premium-logo-transparent.png"
    
    if not os.path.exists(input_path):
        print(f"Error: {input_path} not found")
        return
        
    print("Loading image...")
    img = Image.open(input_path)
    w, h = img.size
    
    # Crop the bottom 30% to remove the "Roofiz Comforts" text
    # Assuming the emblem is centered in the upper part
    crop_h = int(h * 0.70)
    print(f"Cropping image from {w}x{h} to {w}x{crop_h}...")
    img = img.crop((0, 0, w, crop_h))
    
    print("Removing background...")
    # remove background
    out = rembg.remove(img)
    
    print(f"Saving to {output_path}...")
    out.save(output_path, "PNG")
    print("Done processing")

if __name__ == "__main__":
    process()
