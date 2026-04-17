import { useCustomCheckMode } from './CustomCheckModeProvider';
import JsonRuleEditor from './JsonRuleEditor';
import VisualRuleEditor from './VisualRuleEditor';

export interface CustomCheckEditorProps {
  schema: string;
  table: string;
  name: string;
  maxDepth?: number;
}

export default function CustomCheckEditor({
  schema,
  table,
  name,
  maxDepth,
}: CustomCheckEditorProps) {
  const { mode } = useCustomCheckMode();

  return (
    <div className="w-full overflow-x-auto p-0.5 text-primary-text">
      {mode === 'json' ? (
        <JsonRuleEditor name={name} />
      ) : (
        <VisualRuleEditor
          schema={schema}
          table={table}
          name={name}
          maxDepth={maxDepth}
        />
      )}
    </div>
  );
}
