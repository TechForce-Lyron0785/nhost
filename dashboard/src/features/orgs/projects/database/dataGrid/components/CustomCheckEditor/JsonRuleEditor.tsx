import { useLayoutEffect, useRef, useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { Textarea } from '@/components/ui/v3/textarea';
import {
  isGroupNode,
  type RuleNode,
  ruleNodesToPermission,
  unWrapRuleNodes,
  wrapPermissionsInAGroup,
} from '@/features/orgs/projects/database/dataGrid/utils/permissionUtils';
import { cn } from '@/lib/utils';

export interface JsonRuleEditorProps {
  name: string;
}

function serializeRule(value: unknown): string {
  if (!value || typeof value !== 'object') {
    return '{}';
  }

  if (!('type' in (value as object))) {
    return JSON.stringify(value);
  }

  try {
    const node = value as RuleNode;
    const json = isGroupNode(node)
      ? unWrapRuleNodes(node)
      : ruleNodesToPermission([node]);
    return JSON.stringify(json);
  } catch {
    return '{}';
  }
}

export default function JsonRuleEditor({ name }: JsonRuleEditorProps) {
  const { setValue, watch } = useFormContext();
  const value = watch(name);

  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const displayed = draft ?? serializeRule(value);

  // biome-ignore lint/correctness/useExhaustiveDependencies: re-run on `displayed` so the textarea resizes whenever its rendered content changes
  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) {
      return;
    }
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [displayed]);

  function handleChange(event: React.ChangeEvent<HTMLTextAreaElement>) {
    const next = event.target.value;
    setDraft(next);

    const trimmed = next.trim();
    if (trimmed === '') {
      setError(null);
      setValue(name, wrapPermissionsInAGroup({}), { shouldDirty: true });
      return;
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      setError('Invalid JSON');
      return;
    }

    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      setError('Rule must be a JSON object');
      return;
    }

    try {
      const tree = wrapPermissionsInAGroup(parsed as Record<string, unknown>);
      setError(null);
      setValue(name, tree, { shouldDirty: true });
    } catch {
      setError('Unsupported rule shape');
    }
  }

  function handleBlur() {
    setDraft(null);
    setError(null);
  }

  return (
    <div className="mb-2">
      <Textarea
        ref={textareaRef}
        rows={1}
        spellCheck={false}
        value={displayed}
        onChange={handleChange}
        onBlur={handleBlur}
        className={cn(
          'min-h-0 resize-none overflow-x-auto overflow-y-hidden whitespace-pre py-1.5 font-mono text-xs leading-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
          error && 'border-destructive focus-visible:ring-destructive',
        )}
      />
      {error && (
        <p className="mt-1 text-destructive text-xs" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
