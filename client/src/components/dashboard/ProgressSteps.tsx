import { Check, Loader2 } from 'lucide-react';

interface ProgressStep {
  label: string;
  completed: boolean;
  active: boolean;
}

interface ProgressStepsProps {
  steps: ProgressStep[];
}

export default function ProgressSteps({ steps }: ProgressStepsProps) {
  return (
    <div className="flex items-center gap-0">
      {steps.map((step, i) => (
        <div key={i} className="flex items-center">
          <div className="flex items-center gap-2">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold transition-colors ${
              step.completed
                ? 'bg-accent text-white'
                : step.active
                  ? 'bg-accent-light text-accent border-2 border-accent'
                  : 'bg-gray-100 text-text-muted'
            }`}>
              {step.completed ? <Check size={14} /> : i + 1}
            </div>
            <span className={`text-xs font-medium ${
              step.completed || step.active ? 'text-text-primary' : 'text-text-muted'
            }`}>
              {step.label}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div className={`w-8 h-0.5 mx-2 ${
              step.completed ? 'bg-accent' : 'bg-gray-200'
            }`} />
          )}
        </div>
      ))}
    </div>
  );
}
