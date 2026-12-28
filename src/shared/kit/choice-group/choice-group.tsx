import type { ComponentProps, JSX } from 'react';

interface Choice {
  value: string | number;
  label: string;
}

interface ChoiceGroupProps extends Omit<ComponentProps<'input'>, 'type' | 'value' | 'className' | 'id'> {
  type: 'radio' | 'checkbox';
  label: string;
  choices: Choice[];
}

export function ChoiceGroup({ type, label, choices, disabled, ...props }: ChoiceGroupProps): JSX.Element {
  return (
    <fieldset
      disabled={disabled}
      className="min-w-0"
    >
      <legend className="mb-1.5 text-sm font-semibold">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {choices.map((choice) => (
          <label
            key={choice.value}
            className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-border bg-muted px-3 text-[15px] transition-colors hover:border-input has-checked:border-ring has-checked:bg-accent has-focus-visible:ring-1 has-focus-visible:ring-ring has-disabled:cursor-default has-disabled:opacity-60"
          >
            <input
              {...props}
              type={type}
              value={choice.value}
              className="size-4 accent-primary outline-none"
            />
            {choice.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
