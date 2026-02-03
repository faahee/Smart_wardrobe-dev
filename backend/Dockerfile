# Use an official Python runtime as a parent image
FROM python:3.10-slim

# Install system dependencies for OpenCV and other ML libraries
RUN apt-get update && apt-get install -y \
    libgl1 \
    libglib2.0-0 \
    git \
    && rm -rf /var/lib/apt/lists/*

# Set the working directory in the container
WORKDIR /app

# Copy the requirements file into the container
COPY requirements.txt .

# Install dependencies
RUN pip install --no-cache-dir -r requirements.txt onnxruntime

# Install CLIP (Special installation from Git)
RUN pip install --no-cache-dir git+https://github.com/openai/CLIP.git

# Pre-download rembg model (u2net) to avoid runtime download issues
RUN python -c "from rembg import new_session; new_session('u2net')"

# Copy the rest of the application code
COPY . .

# Create necessary directories and set permissions
RUN mkdir -p data/temp_uploads data/cutouts && chmod -R 777 data
# Ensure the .u2net directory exists and is writable (HF Spaces specific)
RUN mkdir -p /.u2net && chmod -R 777 /.u2net
ENV U2NET_HOME=/.u2net

# Expose the port the app runs on
EXPOSE 7860

# Command to run the application
# Note: Hugging Face Spaces expects the app to run on port 7860 by default
CMD ["uvicorn", "api:app", "--host", "0.0.0.0", "--port", "7860"]
