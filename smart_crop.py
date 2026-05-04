import sys
from PIL import Image
import numpy as np
import rembg
import cv2

def process():
    print("Loading image...")
    # Read the original image
    img = Image.open("premium-logo.png").convert("RGBA")
    
    print("Removing background with rembg...")
    # Remove background
    out = rembg.remove(img)
    
    # Convert to OpenCV format (numpy array)
    out_np = np.array(out)
    
    # Extract alpha channel
    alpha = out_np[:, :, 3]
    
    print("Finding the emblem...")
    # Threshold alpha to get a binary mask
    _, mask = cv2.threshold(alpha, 50, 255, cv2.THRESH_BINARY)
    
    # Find contours
    contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    
    if not contours:
        print("No shapes found!")
        return
        
    # Sort contours by area to find the largest one (the emblem)
    contours = sorted(contours, key=cv2.contourArea, reverse=True)
    
    # Get bounding box of the largest contour
    x, y, w, h = cv2.boundingRect(contours[0])
    print(f"Emblem found at x={x}, y={y}, w={w}, h={h}")
    
    # We want to keep ONLY the emblem.
    # We'll create a new transparent image and paste just the emblem area.
    # To be safe and include any floating parts of the logo (like the star!),
    # let's find all contours that are in the upper region or reasonably large.
    # Actually, a better approach: the text is at the bottom. The emblem + star is at the top.
    # Let's find the large contour. The star might be a separate contour above it.
    
    # Let's collect all contours whose bounding boxes intersect or are close to the main emblem
    # Or just say: ignore contours that are below the main emblem.
    
    emblem_bottom = y + h
    
    # Keep contours that are above the bottom of the main emblem
    # Give it a tiny bit of leeway
    keep_mask = np.zeros_like(mask)
    for c in contours:
        cx, cy, cw, ch = cv2.boundingRect(c)
        if cy < emblem_bottom + 10:  # If it's above or slightly below the emblem bottom
            cv2.drawContours(keep_mask, [c], -1, 255, -1)
            
    # Apply the mask to the RGBA image
    out_np[:, :, 3] = cv2.bitwise_and(alpha, keep_mask)
    
    # Now get the bounding box of the kept pixels
    y_indices, x_indices = np.where(keep_mask > 0)
    if len(x_indices) == 0:
        print("Error: Empty mask after filtering.")
        return
        
    min_x, max_x = np.min(x_indices), np.max(x_indices)
    min_y, max_y = np.min(y_indices), np.max(y_indices)
    
    # Add padding
    padding = 20
    min_x = max(0, min_x - padding)
    min_y = max(0, min_y - padding)
    max_x = min(out_np.shape[1], max_x + padding)
    max_y = min(out_np.shape[0], max_y + padding)
    
    # Crop
    final_img_np = out_np[min_y:max_y, min_x:max_x]
    
    # Save
    final_img = Image.fromarray(final_img_np)
    final_img.save("premium-logo-transparent.png")
    print(f"Saved cropped image of size {final_img.size}")

if __name__ == "__main__":
    process()
