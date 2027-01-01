<script lang="ts">
  import Button from '../src/svelte/Button.svelte';
  import Card from '../src/svelte/Card.svelte';
  import Chart from '../src/svelte/Chart.svelte';
  import Clock from '../src/svelte/Clock.svelte';
  import Figures from '../src/svelte/Figures.svelte';
  import Group from '../src/svelte/Group.svelte';
  import Icon from '../src/svelte/Icon.svelte';
  import Input from '../src/svelte/Input.svelte';
  import Logo from '../src/svelte/Logo.svelte';
  import Notice from '../src/svelte/Notice.svelte';
  import PageBar from '../src/svelte/PageBar.svelte';
  import ReorderList from '../src/svelte/ReorderList.svelte';
  import Search from '../src/svelte/Search.svelte';
  import Segments from '../src/svelte/Segments.svelte';
  import Select from '../src/svelte/Select.svelte';
  import Sheet from '../src/svelte/Sheet.svelte';
  import Status from '../src/svelte/Status.svelte';
  import Switch from '../src/svelte/Switch.svelte';
  import Toast from '../src/svelte/Toast.svelte';

  let { name }: { name: string } = $props();
  let active = $state(false);
  let selected = $state('all');
  let section = $state('Foto');
  let text = $state('');
  const labels = ['Foto', 'Video'];
  const samples = labels.map((label, index) => ({ id: label, label, value: String(12 + index), moveLabel: 'Sposta ' + label }));
  let checked = $state(labels);
</script>

{#if name === 'Button'}
  <Button onclick={() => (active = !active)}>{active ? 'Salvato' : 'Salva'}</Button>
{:else if name === 'Input'}
  <Input placeholder="Cerca tag" aria-label="Cerca tag" bind:value={text} />
{:else if name === 'Switch'}
  <Switch aria-label="Anteprime" bind:checked={active} />
{:else if name === 'Select'}
  <Select aria-label="Raccolta" bind:value={selected}>
    <option value="all">Tutti</option>
    <option value="favorites">Preferiti</option>
  </Select>
{:else if name === 'Icon'}
  <Button variant="round" aria-label="Modifica" onclick={() => (active = !active)}><Icon name={active ? 'check' : 'pencil'} /></Button>
{:else if name === 'Sheet'}
  <Button onclick={() => (active = true)}>Apri pannello</Button>
  {#if active}
    <Sheet title="Preferenze" closeLabel="Chiudi" onclose={() => (active = false)}>
      <Input aria-label="Nome" placeholder="Nome" bind:value={text} />
    </Sheet>
  {/if}
{:else if name === 'PageBar'}
  <PageBar label="Pagine">
    {#each labels as item}
      <Button variant="ghost" aria-current={section === item ? 'page' : undefined} onclick={() => (section = item)}>{item}</Button>
    {/each}
  </PageBar>
{:else if name === 'Logo'}
  <Logo name="Foto" />
{:else if name === 'Status'}
  <Button variant="secondary" onclick={() => (active = !active)}>
    <Status state={active ? 'stopped' : 'running'} label={active ? 'Fermo' : 'Attivo'} />
    {active ? 'Fermo' : 'Attivo'}
  </Button>
{:else if name === 'Chart'}
  <div style="width: 20rem; max-width: 100%; height: 12rem; display: grid">
    <Card name="Andamento" shape="chart">
      <Chart lines={[{ label: 'Foto', values: [2, 8, 3, 5, 7] }]} times={[8,9,10,11,12]} slots={5}
        time={hour => hour + ':00'} empty="Nessun dato" format={String} least={10} />
    </Card>
  </div>
{:else if name === 'Search'}
  <p>Digita una lettera per cercare Foto o Video.</p>
  <Search trigger="Cerca" items={labels.map(label => ({ id: label, name: label, link: '#' + label }))} label="Cerca" empty="Nessun risultato" limit={6} />
{:else if name === 'Clock'}
  <Clock locale="it-IT" />
{:else if name === 'Group'}
  <Group name="Preferiti" id="favorites" style="--unit: 6rem; --w: 2">
    {#each labels as item}<Card as="li" shape="bookmark" name={item} />{/each}
  </Group>
{:else if name === 'Notice'}
  <Notice><p>{active ? 'Aggiornato' : 'In attesa'}</p><Button onclick={() => (active = !active)}>Aggiorna</Button></Notice>
{:else if name === 'Toast'}
  <Button onclick={() => (active = !active)}>Mostra avviso</Button>
  <Toast message={active ? 'Salvato' : undefined} />
{:else if name === 'Segments'}
  <div style="position:relative; height: 3rem; width: 10rem">
    <Segments label="Tipo" items={labels.map(label => [label, label])} selected={section} onchange={value => (section = value)} />
  </div>
{:else if name === 'ReorderList'}
  <ReorderList name="metric" label="Righe" hint="Trascina o usa le frecce" items={samples} {checked} onchange={value => (checked = value)} />
{:else if name === 'Card' || name === 'Figures'}
  <div style="width: 18rem; max-width:100%; height: 8rem; display: grid">
    <Card shape="service" name="Raccolta">
      <Figures items={samples} />
    </Card>
  </div>
{/if}
