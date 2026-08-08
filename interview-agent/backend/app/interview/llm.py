"""
LLM wrapper — isolated so we can swap Groq for any OpenAI-compatible provider.
Uses the OpenAI Python SDK pointed at Groq's base URL.
"""

from __future__ import annotations

import json
import os

from dotenv import load_dotenv
from openai import OpenAI

load_dotenv(os.path.join(os.path.dirname(__file__), "..", "..", ".env"))

_client: OpenAI | None = None

GROQ_BASE_URL = "https://api.groq.com/openai/v1"


def _get_client() -> OpenAI:
    global _client
    if _client is None:
        api_key = os.getenv("GROQ_API_KEY", "")
        _client = OpenAI(
            api_key=api_key,
            base_url=GROQ_BASE_URL,
        )
    return _client


def call_llm(
    messages: list[dict[str, str]],
    *,
    temperature: float = 0.7,
    max_tokens: int = 1024,
    json_mode: bool = False,
) -> str:
    """
    Send messages to Groq and return the assistant's text response.

    If json_mode is True, instruct the model to respond with valid JSON.
    """
    client = _get_client()
    model = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")

    kwargs: dict = {
        "model": model,
        "messages": messages,
        "temperature": temperature,
        "max_tokens": max_tokens,
    }
    if json_mode:
        kwargs["response_format"] = {"type": "json_object"}

    completion = client.chat.completions.create(**kwargs)
    return completion.choices[0].message.content or ""


def call_llm_json(
    messages: list[dict[str, str]],
    *,
    temperature: float = 0.5,
    max_tokens: int = 1024,
) -> dict:
    """Call LLM and parse the result as JSON."""
    raw = call_llm(messages, temperature=temperature, max_tokens=max_tokens, json_mode=True)
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        # Fallback: try to extract JSON from markdown fences
        if "```json" in raw:
            raw = raw.split("```json")[1].split("```")[0]
        elif "```" in raw:
            raw = raw.split("```")[1].split("```")[0]
        return json.loads(raw.strip())
