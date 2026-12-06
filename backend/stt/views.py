import requests
from django.conf import settings
from rest_framework.decorators import api_view, throttle_classes, parser_classes
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.response import Response
from rest_framework import status
from rest_framework.throttling import AnonRateThrottle


class STTThrottle(AnonRateThrottle):
    scope = 'stt'  # own counter, not shared with the other tools
    rate = '5/min'


GROQ_URL = 'https://api.groq.com/openai/v1/audio/transcriptions'

# Models tried in order; fallback if the first one fails
GROQ_MODELS = ['whisper-large-v3-turbo', 'whisper-large-v3']

MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB

ALLOWED_TYPES = {
    'audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/wave', 'audio/x-wav',
    'audio/ogg', 'audio/webm', 'audio/flac', 'audio/mp4', 'audio/m4a',
    'audio/x-m4a', 'video/webm', 'audio/x-flac',
}

# Groq detects the audio format from the file extension
EXTENSIONS = {
    'audio/mpeg': 'mp3', 'audio/mp3': 'mp3',
    'audio/wav': 'wav', 'audio/wave': 'wav', 'audio/x-wav': 'wav',
    'audio/ogg': 'ogg', 'audio/webm': 'webm', 'video/webm': 'webm',
    'audio/flac': 'flac', 'audio/x-flac': 'flac',
    'audio/mp4': 'm4a', 'audio/m4a': 'm4a', 'audio/x-m4a': 'm4a',
}


@api_view(['POST'])
@throttle_classes([STTThrottle])
@parser_classes([MultiPartParser, FormParser])
def transcribe(request):
    audio_file = request.FILES.get('audio')
    if not audio_file:
        return Response({'error': 'Audio file is required.'}, status=status.HTTP_400_BAD_REQUEST)

    if audio_file.size > MAX_FILE_SIZE:
        return Response({'error': 'File too large. Maximum 10 MB.'}, status=status.HTTP_400_BAD_REQUEST)

    raw_ct = audio_file.content_type or 'audio/mpeg'
    base_ct = raw_ct.split(';')[0].strip().lower()
    if base_ct not in ALLOWED_TYPES:
        return Response({'error': f'Unsupported audio format: {raw_ct}.'}, status=status.HTTP_400_BAD_REQUEST)

    key = settings.GROQ_API_KEY
    if not key:
        return Response({'error': 'Transcription service not configured.'}, status=status.HTTP_503_SERVICE_UNAVAILABLE)

    audio_bytes = audio_file.read()
    filename = f'audio.{EXTENSIONS[base_ct]}'

    try:
        for model in GROQ_MODELS:
            resp = requests.post(
                GROQ_URL,
                headers={'Authorization': f'Bearer {key}'},
                files={'file': (filename, audio_bytes, base_ct)},
                data={'model': model, 'response_format': 'json'},
                timeout=60,
            )
            if resp.status_code == 200:
                return Response({'text': resp.json().get('text', '').strip()})

            print(f'STT: {model} -> {resp.status_code} {resp.text[:200]}')
            if resp.status_code == 400:
                return Response({'error': 'Transcription failed: the audio file could not be read.'}, status=status.HTTP_400_BAD_REQUEST)

        if resp.status_code == 429:
            return Response({'error': 'Transcription service is busy. Please try again later.'}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
        return Response({'error': 'Transcription failed. Please try again.'}, status=status.HTTP_502_BAD_GATEWAY)

    except requests.Timeout:
        return Response({'error': 'Transcription timed out. Please try a shorter audio file.'}, status=status.HTTP_504_GATEWAY_TIMEOUT)
    except requests.RequestException as e:
        return Response({'error': f'Network error: {str(e)}'}, status=status.HTTP_502_BAD_GATEWAY)
