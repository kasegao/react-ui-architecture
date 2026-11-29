import { css } from '@kasegao/dads-ui/css';
import type { ReactNode } from 'react';

const header = css({ borderBottomWidth: '1', borderColor: 'solid-gray.200' });
const inner = { marginInline: 'auto', maxWidth: '[70rem]', paddingInline: { base: '16', desktop: '24' } } as const;
const headerInner = css({ ...inner, paddingBlock: '16' });
const serviceName = css({ textStyle: 'std-18B-160' });
const main = css({ ...inner, paddingBlock: { base: '24', desktop: '32' } });

export function AppLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <header className={header}>
        <div className={headerInner}>
          <p className={serviceName}>サンプルコンソール</p>
        </div>
      </header>
      <main className={main}>{children}</main>
    </>
  );
}
