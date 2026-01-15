"use client"

import * as React from "react"
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter"
import { oneDark, oneLight } from "react-syntax-highlighter/dist/esm/styles/prism"
import { useTheme } from "next-themes"

interface CodeBlockProps {
  content: string
  technologyName: string
}

// Map technology names to programming languages
const LANGUAGE_MAP: Record<string, string> = {
  typescript: "typescript",
  javascript: "javascript",
  python: "python",
  java: "java",
  cpp: "cpp",
  "c++": "cpp",
  csharp: "csharp",
  "c#": "csharp",
  go: "go",
  rust: "rust",
  php: "php",
  ruby: "ruby",
  swift: "swift",
  kotlin: "kotlin",
  html: "html",
  css: "css",
  sql: "sql",
  bash: "bash",
  shell: "bash",
  json: "json",
  yaml: "yaml",
  markdown: "markdown",
}

// Detect if content contains code blocks
function detectCodeBlocks(content: string): Array<{ code: string; language: string; startIndex: number; endIndex: number }> {
  const codeBlocks: Array<{ code: string; language: string; startIndex: number; endIndex: number }> = []
  
  // Match code blocks with language identifier: ```language\ncode\n```
  const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g
  let match: RegExpExecArray | null
  
  while ((match = codeBlockRegex.exec(content)) !== null) {
    const language = match[1]?.toLowerCase() || ""
    const code = match[2]
    codeBlocks.push({
      code,
      language,
      startIndex: match.index,
      endIndex: match.index + match[0].length,
    })
  }
  
  // Also detect inline code patterns like `code` or function signatures
  // This is a simple heuristic - if content looks like code, treat it as code
  const inlineCodeRegex = /`([^`]+)`/g
  const inlineMatches: Array<{ code: string; startIndex: number; endIndex: number }> = []
  
  while ((match = inlineCodeRegex.exec(content)) !== null) {
    // Skip if already part of a code block
    const currentMatch = match
    const isInCodeBlock = codeBlocks.some(
      (block) => currentMatch.index >= block.startIndex && currentMatch.index < block.endIndex
    )
    if (!isInCodeBlock) {
      inlineMatches.push({
        code: currentMatch[1],
        startIndex: currentMatch.index,
        endIndex: currentMatch.index + currentMatch[0].length,
      })
    }
  }
  
  return codeBlocks
}

// Detect language from technology name or code content
function detectLanguage(content: string, technologyName: string): string | null {
  const techLower = technologyName.toLowerCase()
  
  // First, check if there's an explicit language in code blocks
  const codeBlocks = detectCodeBlocks(content)
  if (codeBlocks.length > 0 && codeBlocks[0].language) {
    const lang = codeBlocks[0].language.toLowerCase()
    if (LANGUAGE_MAP[lang]) {
      return LANGUAGE_MAP[lang]
    }
  }
  
  // Map technology name to language
  for (const [key, lang] of Object.entries(LANGUAGE_MAP)) {
    if (techLower.includes(key)) {
      return lang
    }
  }
  
  // Heuristic: if content looks like code (contains function signatures, etc.)
  const codePatterns = [
    /function\s+\w+\s*\(/,
    /const\s+\w+\s*=\s*\(/,
    /class\s+\w+/,
    /interface\s+\w+/,
    /def\s+\w+\s*\(/,
    /public\s+\w+\s+\w+\s*\(/,
    /<\w+>/,
  ]
  
  const hasCodePattern = codePatterns.some((pattern) => pattern.test(content))
  if (hasCodePattern) {
    // Try to infer from technology name again with fuzzy matching
    if (techLower.includes("type") || techLower.includes("ts")) return "typescript"
    if (techLower.includes("js")) return "javascript"
    if (techLower.includes("py")) return "python"
    if (techLower.includes("java") && !techLower.includes("script")) return "java"
    
    // Default to typescript/javascript for function signatures
    if (/function\s+\w+\s*\(|const\s+\w+\s*=\s*\(|:\s*\w+/.test(content)) {
      return "typescript"
    }
  }
  
  return null
}

export function CodeBlock({ content, technologyName }: CodeBlockProps) {
  const { theme } = useTheme()
  const [mounted, setMounted] = React.useState(false)
  
  React.useEffect(() => {
    setMounted(true)
  }, [])
  
  const codeBlocks = detectCodeBlocks(content)
  
  // If content contains explicit code blocks (```), render them with syntax highlighting
  if (codeBlocks.length > 0) {
    let lastIndex = 0
    const parts: Array<{ type: "text" | "code"; content: string; language?: string }> = []
    
    codeBlocks.forEach((block) => {
      // Add text before code block
      if (block.startIndex > lastIndex) {
        const textBefore = content.substring(lastIndex, block.startIndex).trim()
        if (textBefore) {
          parts.push({
            type: "text",
            content: textBefore,
          })
        }
      }
      
      // Add code block
      const detectedLang = block.language || detectLanguage(block.code, technologyName) || "typescript"
      parts.push({
        type: "code",
        content: block.code,
        language: detectedLang,
      })
      
      lastIndex = block.endIndex
    })
    
    // Add remaining text
    if (lastIndex < content.length) {
      const textAfter = content.substring(lastIndex).trim()
      if (textAfter) {
        parts.push({
          type: "text",
          content: textAfter,
        })
      }
    }
    
    return (
      <div className="space-y-2 w-full overflow-hidden">
        {parts.map((part, index) => {
          if (part.type === "code") {
            return (
              <div key={index} className="w-full overflow-x-auto">
                <SyntaxHighlighter
                  language={part.language || "typescript"}
                  style={mounted && theme === "dark" ? oneDark : oneLight}
                  customStyle={{
                    margin: 0,
                    borderRadius: "0.5rem",
                    fontSize: "0.875rem",
                    padding: "0.75rem",
                    overflowX: "auto",
                    maxWidth: "100%",
                    wordBreak: "break-word",
                    overflowWrap: "break-word",
                  }}
                  PreTag="div"
                  wrapLines={true}
                  wrapLongLines={true}
                >
                  {part.content}
                </SyntaxHighlighter>
              </div>
            )
          }
          return (
            <p key={index} className="text-gray-900 dark:text-white whitespace-normal break-words overflow-wrap-anywhere">
              {part.content}
            </p>
          )
        })}
      </div>
    )
  }
  
  // Otherwise, render as plain text with inline code highlighting only
  // Never render entire content as code block unless it's explicitly marked
  const inlineCodeRegex = /`([^`]+)`/g
  const parts: Array<{ type: "text" | "code"; content: string }> = []
  let lastIndex = 0
  let match: RegExpExecArray | null
  
  while ((match = inlineCodeRegex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      parts.push({
        type: "text",
        content: content.substring(lastIndex, match.index),
      })
    }
    parts.push({
      type: "code",
      content: match[1],
    })
    lastIndex = match.index + match[0].length
  }
  
  if (lastIndex < content.length) {
    parts.push({
      type: "text",
      content: content.substring(lastIndex),
    })
  }
  
  if (parts.length === 1 && parts[0].type === "text") {
    return <span className="whitespace-normal break-words overflow-wrap-anywhere block">{content}</span>
  }
  
  return (
    <span className="whitespace-normal break-words overflow-wrap-anywhere block">
      {parts.map((part, index) => {
        if (part.type === "code") {
          return (
            <code
              key={index}
              className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-sm font-mono break-all inline"
            >
              {part.content}
            </code>
          )
        }
        return <span key={index} className="inline">{part.content}</span>
      })}
    </span>
  )
}
