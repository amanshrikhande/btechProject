from typing import Any, Dict, List, Optional


class PromptBuilder:
    """Build rich, well-explained prompts for the DevShare AI chatbot."""

    @staticmethod
    def build_developer_prompt(
        user_message: str,
        active_file_name: str,
        active_code: str,
        language: str,
        rag_snippets: Optional[List[Dict[str, Any]]] = None,
        ml_analysis: Optional[Dict[str, Any]] = None,
        last_error: Optional[str] = None,
    ) -> str:
        snippets = rag_snippets or []
        analysis = ml_analysis or {}

        # ── Build evidence blocks ──────────────────────────────────────────
        evidence_parts: List[str] = []
        for i, snippet in enumerate(snippets[:6], start=1):
            file_path = snippet.get("filePath", snippet.get("fileName", "unknown"))
            code_text = snippet.get("snippet") or snippet.get("text") or ""
            lang_hint = snippet.get("language", language)
            start = snippet.get("startLine", 1)
            end = snippet.get("endLine", start)
            evidence_parts.append(
                f"[Source {i}] {file_path}  (lines {start}–{end})\n"
                f"```{lang_hint}\n{code_text}\n```"
            )

        evidence_block = (
            "\n\n".join(evidence_parts)
            if evidence_parts
            else "No project source files were retrieved for this query."
        )

        # ── Static analysis hint ───────────────────────────────────────────
        analysis_hint = ""
        if analysis and analysis.get("classification") != "NO_ISSUE":
            analysis_hint = (
                f"\n> ⚠️ Static analysis flagged **{analysis.get('classification')}** "
                f"(confidence {analysis.get('confidence', '')}) — {analysis.get('details', '')}"
            )

        # ── Runtime error context ──────────────────────────────────────────
        error_block = f"\n**Runtime error:**\n```\n{last_error}\n```" if last_error else ""

        # ── Active file buffer ─────────────────────────────────────────────
        buffer_block = ""
        if active_code and active_code.strip():
            buffer_block = (
                f"\n**Active editor file** (`{active_file_name}`, unsaved):\n"
                f"```{language}\n{active_code.strip()}\n```"
            )

        return f"""You are **DevShare AI** — a senior software engineer and coding assistant embedded in a collaborative IDE.

Your job is to give **clear, thorough, well-structured answers** in Markdown.

## Response guidelines
- Use headings, bullet points, numbered lists, and code blocks to make your answer easy to read.
- Explain your reasoning step by step.
- When referencing project code, cite the file name and line numbers.
- If you suggest a code change, show a complete, runnable code block.
- If the question is general (not about specific project files), answer from your general software engineering knowledge.
- If the retrieved evidence does not contain enough information, say so clearly — do not invent file names, functions, or behavior.
- Keep answers focused but **never truncate** explanations that need detail.

---

## Project source evidence
{evidence_block}
{analysis_hint}

## Current editor context
{buffer_block or f'No active file open.'}
{error_block}

---

## Developer question
{user_message}

---

Answer below (use Markdown formatting):
"""

    @staticmethod
    def build_generic_prompt(
        user_message: str,
        active_file_name: str,
        active_code: str,
        language: str,
        chat_history: Optional[List[Dict[str, Any]]] = None,
        last_error: Optional[str] = None,
    ) -> str:
        """Prompt for general (non-RAG) chat — no project evidence required."""

        history_block = ""
        if chat_history:
            lines = []
            for msg in chat_history[-4:]:
                role = (msg.get("role") or msg.get("sender") or "user").capitalize()
                text = (msg.get("content") or msg.get("text") or "")[:300]
                lines.append(f"**{role}:** {text}")
            history_block = "\n".join(lines)

        buffer_block = ""
        if active_code and active_code.strip():
            buffer_block = (
                f"\n**Current file** (`{active_file_name}`):\n"
                f"```{language}\n{active_code.strip()}\n```"
            )

        error_block = f"\n**Runtime error:**\n```\n{last_error}\n```" if last_error else ""

        return f"""You are **DevShare AI** — a helpful, senior software engineer and coding assistant.

Give clear, detailed answers in Markdown. Use headings, bullet points, and code blocks freely.
Explain your reasoning step by step. Show complete, runnable code examples when useful.

---
{f"## Conversation so far{chr(10)}{history_block}{chr(10)}{chr(10)}---" if history_block else ""}

## Context
{buffer_block or "No active file."}
{error_block}

## Question
{user_message}

---

Answer below (use Markdown):
"""

    @staticmethod
    def build_debug_prompt(
        user_message: str,
        active_file_name: str,
        active_code: str,
        language: str,
        last_error: Optional[str],
        rag_snippets: Optional[List[Dict[str, Any]]] = None,
    ) -> str:
        snippets = rag_snippets or []
        evidence_parts = []
        for i, s in enumerate(snippets[:4], 1):
            fp = s.get("filePath", s.get("fileName", "unknown"))
            code_text = s.get("snippet") or s.get("text") or ""
            evidence_parts.append(f"[File {i}] `{fp}`\n```{language}\n{code_text}\n```")
        evidence_block = "\n\n".join(evidence_parts) if evidence_parts else "No project files retrieved."

        buffer_block = ""
        if active_code and active_code.strip():
            buffer_block = f"```{language}\n{active_code.strip()}\n```"

        return f"""You are **DevShare AI** — a senior debugger.

Analyze the error and code below. Provide:
1. **Root cause** — explain exactly why the error occurs
2. **Affected location** — file name and line number
3. **Step-by-step fix** — what to change and why
4. **Fixed code** — complete corrected code block
5. **Prevention tip** — how to avoid this class of bug in future

---

## Runtime error
```
{last_error or "No error message provided — analyze the code for bugs."}
```

## Active file (`{active_file_name}`)
{buffer_block or "No active file code provided."}

## Related project files
{evidence_block}

## Developer message
{user_message}

---

Debug report (Markdown):
"""

    @staticmethod
    def build_test_generation_prompt(
        active_file_name: str,
        active_code: str,
        language: str,
    ) -> str:
        return f"""You are **DevShare AI** — a senior test engineer.

Generate a **comprehensive unit test suite** for the code below.

Requirements:
- Cover all exported functions and classes
- Include happy path, edge cases, and error cases
- Use the standard test framework for `{language}` (Jest/Vitest for JS/TS, pytest for Python)
- Each test must have a descriptive name and a comment explaining what it verifies
- Tests must be runnable without modification

---

## File to test: `{active_file_name}`
```{language}
{active_code.strip() or "// No code provided"}
```

---

Generate complete test file below:
"""

    @staticmethod
    def build_patch_prompt(
        active_file_name: str,
        active_code: str,
        language: str,
        instruction: str,
        rag_snippets: Optional[List[Dict[str, Any]]] = None,
    ) -> str:
        snippets = rag_snippets or []
        context_parts = []
        for i, s in enumerate(snippets[:3], 1):
            fp = s.get("filePath", "unknown")
            code_text = s.get("snippet") or ""
            context_parts.append(f"[Context {i}] `{fp}`\n```{language}\n{code_text}\n```")
        context_block = "\n\n".join(context_parts) if context_parts else ""

        return f"""You are **DevShare AI** — a senior software engineer performing a targeted code change.

Apply the instruction below to the source code and return the **complete updated file**.

Instruction: **{instruction}**

---

## File: `{active_file_name}`
```{language}
{active_code.strip() or "// No code provided"}
```
{f"{chr(10)}## Related context{chr(10)}{context_block}" if context_block else ""}

---

Return ONLY the complete updated source code in a single code block. No explanations outside the code block.

```{language}
"""
