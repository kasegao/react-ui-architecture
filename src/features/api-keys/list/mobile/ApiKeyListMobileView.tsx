import {
  Button,
  Dd,
  Dl,
  Dt,
  Heading,
  HeadingTitle,
  ResourceList,
  ResourceListBody,
  ResourceListContents,
  ResourceListSub,
  ResourceListSupport,
  ResourceListTitle,
} from '@kasegao/dads-ui';
import { css } from '@kasegao/dads-ui/css';
import { flex, stack } from '@kasegao/dads-ui/patterns';
import {
  ApiKeyListCount,
  ApiKeyListFilterForm,
  ApiKeyListNotice,
  ApiKeyListUnavailableView,
  ApiKeyStatusChip,
  RevokeDialogView,
} from '../shared/ApiKeyListParts';
import type { ApiKeyListMobileScreen, ApiKeyListMobileViewModel } from './ApiKeyListMobileViewModel';

type ListScreen = Extract<ApiKeyListMobileScreen, { type: 'list' }>;
type DetailScreen = Extract<ApiKeyListMobileScreen, { type: 'detail' }>;

const fullWidth = css({ width: 'full' });
const itemButton = css({ width: 'full', textAlign: 'left', cursor: 'pointer' });
const mono = css({ fontFamily: 'mono' });

export function ApiKeyListMobileView({
  screen,
  revokeDialog,
  notice,
  onCreate,
}: ApiKeyListMobileViewModel) {
  return (
    <div className={stack({ gap: '24' })}>
      {screen.type === 'detail' ? (
        <Detail screen={screen} notice={notice} />
      ) : (
        <>
          <Heading size='28'>
            <HeadingTitle level='h1'>APIキー</HeadingTitle>
          </Heading>
          <Button className={fullWidth} size='lg' variant='solid-fill' onClick={onCreate}>
            APIキーを発行
          </Button>
          <ApiKeyListNotice notice={notice} />
          {screen.type === 'list' ? (
            <List screen={screen} />
          ) : (
            <ApiKeyListUnavailableView state={screen} />
          )}
        </>
      )}
      <RevokeDialogView dialog={revokeDialog} />
    </div>
  );
}

function List({ screen: { filter, items, totalCount, onOpen } }: { screen: ListScreen }) {
  return (
    <>
      <ApiKeyListFilterForm filter={filter} />
      <ApiKeyListCount total={totalCount} shown={items.length} />
      {items.length === 0 ? (
        <p>条件に一致するAPIキーはありません。</p>
      ) : (
        <ul>
          {items.map((item) => (
            <li key={item.id}>
              <ResourceList variant='list'>
                <ResourceListBody asChild={true}>
                  <button className={itemButton} type='button' onClick={() => onOpen(item.id)}>
                    <ResourceListContents>
                      <ResourceListTitle as='p'>{item.name}</ResourceListTitle>
                      <ResourceListSupport className={mono}>{item.maskedKey}</ResourceListSupport>
                    </ResourceListContents>
                    <ResourceListSub>
                      <ApiKeyStatusChip status={item.status} />
                    </ResourceListSub>
                  </button>
                </ResourceListBody>
              </ResourceList>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function Detail({
  screen: { item, onBack, onRevoke },
  notice,
}: {
  screen: DetailScreen;
  notice: ApiKeyListMobileViewModel['notice'];
}) {
  return (
    <>
      <div>
        <Button size='md' variant='text' onClick={onBack}>
          一覧へ戻る
        </Button>
      </div>
      <div className={flex({ wrap: 'wrap', align: 'center', gap: '8' })}>
        <Heading size='28'>
          <HeadingTitle level='h1'>{item.name}</HeadingTitle>
        </Heading>
        <ApiKeyStatusChip status={item.status} />
      </div>
      <ApiKeyListNotice notice={notice} />
      <Dl>
        <Dt>キー</Dt>
        <Dd className={mono}>{item.maskedKey}</Dd>
        <Dt>権限</Dt>
        <Dd>{item.scopeLabel}</Dd>
        <Dt>作成日</Dt>
        <Dd>{item.createdAt}</Dd>
        <Dt>有効期限</Dt>
        <Dd>{item.expiresAt}</Dd>
        <Dt>最終使用日</Dt>
        <Dd>{item.lastUsedAt}</Dd>
      </Dl>
      {item.canRevoke && (
        <Button className={fullWidth} size='lg' variant='outline' onClick={onRevoke}>
          このキーを失効
        </Button>
      )}
    </>
  );
}
