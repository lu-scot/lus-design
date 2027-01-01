import { ArrowLeft } from 'lucide-react';
import { Button, useAppearanceStore } from '../src';
import { Control } from './controls';
import { formNames, modules, svelteNames } from './catalog';
import { FormExamples } from './FormExamples';

const common = ['Button', 'Input', 'Select', 'Switch'];
const reactNames = [...common, ...formNames];

export function frameworkPath(name: string, svelte = !reactNames.includes(name)) {
  return `Frameworks/${svelte ? 'Svelte' : 'React'}/${name}`;
}

export function Frameworks({ path, navigate }: { path: string; navigate: (path: string) => void }) {
  const { mode, accent } = useAppearanceStore();
  const [, framework, requested] = path.split('/');
  const svelte = framework === 'Svelte';
  const names = svelte ? svelteNames : reactNames;
  const name = names.includes(requested) ? requested : 'Button';
  const reactPath = modules.find(m => m.names.includes(name))?.path ?? 'components/forms/Controls';
  const code = svelte
    ? `import ${name} from 'lus-design/svelte/${name}';`
    : `import { ${name} } from 'lus-design/${reactPath}';`;
  return (
    <>
      <a className="return" href="#"><ArrowLeft size={17} /> Componenti</a>
      <div className="heading">
        <h1>{name}</h1>
        <div className="demo-row" role="group" aria-label="Framework">
          {['React', 'Svelte'].map(label => {
            const next = label === 'Svelte';
            return (
              <Button key={label} aria-pressed={next === svelte} variant={next === svelte ? 'default' : 'outline'}
                onClick={() => {
                  const available = next ? svelteNames : reactNames;
                  navigate(frameworkPath(available.includes(name) ? name : 'Button', next));
                }}>
                {label}
              </Button>
            );
          })}
        </div>
      </div>
      <div className="demo-row wrap framework-link" role="group" aria-label="Componenti del framework">
        {names.map(item => (
          <Button size="sm" key={item} variant={name === item ? 'secondary' : 'ghost'}
            aria-pressed={name === item} onClick={() => navigate(frameworkPath(item, svelte))}>{item}</Button>
        ))}
      </div>
      <div className="play" key={name}>
        {svelte ? (
          <div className="frame full">
            <iframe title={name} src={'svelte.html?' + new URLSearchParams({ name, mode, accent })} />
          </div>
        ) : (
          <div className="stage">
            {common.includes(name) ? <Control name={name} /> : <FormExamples name={name} />}
          </div>
        )}
      </div>
      <div className="code"><b>Import</b><pre>{code}</pre></div>
    </>
  );
}
