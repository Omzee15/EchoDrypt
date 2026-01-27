# EchoDrypt

A simple, secure steganography tool that lets you hide and reveal secret messages within images — all processing happens locally in your browser.

## What is Steganography?

Steganography is the practice of concealing secret information within ordinary, non-secret data. Unlike encryption, which makes data unreadable, steganography hides the very existence of the secret message.

The word comes from Greek: *steganos* (στεγανός) meaning "covered" and *graphein* (γράφειν) meaning "to write" — literally "covered writing."

### How It Works

Digital images are made up of pixels, each containing color values (Red, Green, Blue). By making tiny, imperceptible changes to these values, we can encode hidden data. The human eye cannot detect these subtle modifications, making the image appear completely normal.

## Supported Methods

| Method | Description | Capacity |
|--------|-------------|----------|
| **LSB** | Modifies the least significant bit of red channel pixels | Standard |
| **LSB RGB** | Uses all three color channels (R, G, B) for encoding | 3x capacity |
| **Alpha Channel** | Hides data in the transparency layer (PNG only) | Standard |
| **Bit Pattern** | Distributes data across RGB channels using alternating patterns | Better concealment |

## Features

- **Encrypt**: Upload an image, enter your secret message, choose a method, and download the encoded image
- **Decrypt**: Upload an encoded image to automatically try all decryption methods and reveal hidden messages
- **100% Client-Side**: No data leaves your browser — complete privacy guaranteed
- **Multiple Techniques**: Choose from 4 different steganography methods

## Usage

1. **To Hide a Message**:
   - Go to the "Encrypt" tab
   - Upload a carrier image (PNG recommended)
   - Enter your secret message
   - Select an encoding method
   - Click "Encrypt & Download"

2. **To Reveal a Message**:
   - Go to the "Decrypt" tab
   - Upload the encoded image
   - Click "Decrypt Image"
   - View results from all decryption methods

## Privacy & Security

All image processing happens entirely in your browser using the HTML5 Canvas API. No images or messages are ever uploaded to any server.

## License

MIT License
