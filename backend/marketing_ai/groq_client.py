"""Small Groq chat helper shared by the marketing tools."""
import json
import re

import requests
from django.conf import settings

GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'


class AIError(RuntimeError):
    pass


def chat(messages, models=('openai/gpt-oss-20b', 'openai/gpt-oss-120b'), max_tokens=1500,
         temperature=0.4, want_json=False, timeout=40):
    """Returns the model answer (text, or parsed JSON when want_json). Tries each model in turn."""
    key = settings.GROQ_API_KEY
    if not key:
        raise AIError('not_configured')
    error = 'failed'
    for model in models:
        body = {
            'model': model,
            'messages': messages,
            'temperature': temperature,
            'max_tokens': max_tokens,
            'reasoning_effort': 'low',
            'include_reasoning': False,
        }
        if want_json:
            body['response_format'] = {'type': 'json_object'}
        try:
            resp = requests.post(GROQ_URL, headers={'Authorization': f'Bearer {key}'}, json=body, timeout=timeout)
        except requests.RequestException as e:
            error = 'network'
            print(f'marketing_ai: {model} -> {e}')
            continue
        if resp.status_code != 200:
            error = 'quota' if resp.status_code == 429 else f'groq_{resp.status_code}'
            print(f'marketing_ai: {model} -> {resp.status_code} {resp.text[:200]}')
            continue
        content = (resp.json()['choices'][0]['message'].get('content') or '').strip()
        if not content:
            error = 'empty'
            continue
        if not want_json:
            return content
        try:
            return json.loads(content)
        except ValueError:
            match = re.search(r'\{.*\}', content, re.S)
            if match:
                try:
                    return json.loads(match.group(0))
                except ValueError:
                    pass
            error = 'bad_json'
    raise AIError(error)
