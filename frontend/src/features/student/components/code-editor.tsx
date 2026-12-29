"use client";
import { java } from "@codemirror/lang-java";
import CodeMirror, { EditorView } from "@uiw/react-codemirror";

const extensions = [java(), EditorView.lineWrapping];

export default function CodeEditor({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  return <CodeMirror className="editor" aria-label={label} value={value} onChange={onChange} extensions={extensions} basicSetup={{ foldGutter: false, tabSize: 4 }} indentWithTab={false} />;
}
