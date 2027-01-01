import { useId, useRef, useState } from 'react';
import { Image, Music, X } from 'lucide-react';
import {
  Action, ActionLink, Field, MediaDialog, ProgressBar, SegmentedRadio, SettingsGroup,
  Sheet, SurfaceList, SwitchList, TextArea
} from '../src/components/forms/Controls';
import { Switch } from '../src/components/ui/switch';

const options = [
  { id: 1, title: 'Immagini', detail: 'PNG e JPEG', icon: <Image /> },
  { id: 2, title: 'Musica', detail: '', icon: <Music /> }
];

export function FormExamples({ name }: { name: string }) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState(false);
  const [chosen, setChosen] = useState(new Set([1]));
  const [value, setValue] = useState(50);
  const toggle = () => setActive(!active);
  const action = <Action aria-pressed={active} onClick={toggle} variant={active ? 'primary' : 'tonal'}>{active ? 'Selezionato' : 'Seleziona'}</Action>;
  switch (name) {
    case 'Action': return <div className="demo-row wrap">
      {action}
      <Action variant="danger" onClick={() => setActive(false)}>Annulla selezione</Action>
    </div>;
    case 'ActionLink': return <ActionLink download="sample.txt" href="data:text/plain,Sample">Salva esempio</ActionLink>;
    case 'Field': return <Field aria-label="Nome" placeholder="Nome" />;
    case 'TextArea': return <TextArea rows={3} aria-label="Note" placeholder="Note" />;
    case 'SegmentedRadio': return <SegmentedRadio name={id} options={[25, 50, 75]} value={value} onChange={setValue} label={n => n + '%'} />;
    case 'ProgressBar': return <><Action onClick={() => setValue((value + 25) % 125)}>Avanza</Action><ProgressBar label="Avanzamento" value={value} /></>;
    case 'SettingsGroup': return <SettingsGroup title="Suoni"><label>Riproduci suoni <Switch checked={active} onChange={toggle} /></label></SettingsGroup>;
    case 'SurfaceList': return <SurfaceList><li className="list-group-item">{action}</li><li className="list-group-item">Elementi selezionati: {Number(active)}</li></SurfaceList>;
    case 'SwitchList': return <SwitchList options={options} all="Tutti" chosen={chosen} onChange={setChosen} />;
    case 'Sheet': return <>
      <Action onClick={toggle}>Apri pannello</Action>
      {active && <Sheet aria-labelledby={id} onDismiss={toggle}><h2 id={id}>Dettagli</h2><Action autoFocus onClick={toggle}>Chiudi</Action></Sheet>}
    </>;
    case 'MediaDialog': return <>
      <Action onClick={() => dialog.current!.showModal()}>Apri anteprima</Action>
      <MediaDialog ref={dialog} aria-label="Anteprima"><Action variant="media" aria-label="Chiudi" onClick={() => dialog.current!.close()}><X aria-hidden /></Action></MediaDialog>
    </>;
  }
}
