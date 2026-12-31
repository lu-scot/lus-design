import type { AppUpdate, UpdateInstall } from '../../api';

export type UpdateActions = {
  start: { mutate: () => void; isPending: boolean };
  restart: { mutate: () => void; isPending: boolean; isSuccess: boolean };
};

export type UpdateControls = UpdateActions & {
  update: AppUpdate | undefined;
  install: UpdateInstall | undefined;
  setNotesOpen: (open: boolean) => void;
};

const PROBLEMS = {
  failed: 'The update did not install.',
  notReadyYet: 'The new version is not ready for this computer yet. Try again in a while.'
};

/** How the install goes once it has started, with what the person can do next. */
export function ControlledUpdateStatus({ update, install, start, restart }: UpdateActions & {
  update: AppUpdate;
  install: Exclude<UpdateInstall, { state: 'idle' }>;
}) {
  if (install.state === 'installing') {
    return (
      <div className="update-status" role="status">
        <span>Updating: {install.percent}%</span>
        <progress className="progress" max={100} value={install.percent} aria-label="Update progress" />
      </div>
    );
  }
  if (install.state === 'ready') {
    return (
      <div className="update-status" role="status">
        <span>Restart to use the new version.</span>
        <button className="btn btn-primary btn-sm" type="button"
          disabled={restart.isPending || restart.isSuccess} onClick={() => restart.mutate()}>
          Restart
        </button>
      </div>
    );
  }
  return (
    <div className="update-status" role="status">
      <span>{PROBLEMS[install.state]}</span>
      <div className="flex flex-wrap gap-2">
        <button className="btn btn-primary btn-sm" type="button"
          disabled={start.isPending} onClick={() => start.mutate()}>
          Try again
        </button>
        <a className="btn btn-outline-light btn-sm" href={update.url} target="_blank" rel="noreferrer noopener">
          Open releases
        </a>
      </div>
    </div>
  );
}
