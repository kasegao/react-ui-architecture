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
import { useTranslation } from 'react-i18next';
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
  const { t } = useTranslation();
  return (
    <div className={stack({ gap: '24' })}>
      {screen.type === 'detail' ? (
        <Detail screen={screen} notice={notice} />
      ) : (
        <>
          <Heading size='28'>
            <HeadingTitle level='h1'>{t('apiKeyList.title')}</HeadingTitle>
          </Heading>
          <Button className={fullWidth} size='lg' variant='solid-fill' onClick={onCreate}>
            {t('apiKeyList.create')}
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
  const { t } = useTranslation();
  return (
    <>
      <ApiKeyListFilterForm filter={filter} />
      <ApiKeyListCount total={totalCount} shown={items.length} />
      {items.length === 0 ? (
        <p>{t('apiKeyList.noMatch')}</p>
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
  const { t } = useTranslation();
  return (
    <>
      <div>
        <Button size='md' variant='text' onClick={onBack}>
          {t('common.backToList')}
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
        <Dt>{t('apiKey.key')}</Dt>
        <Dd className={mono}>{item.maskedKey}</Dd>
        <Dt>{t('apiKey.scope')}</Dt>
        <Dd>{t(`apiKey.scopes.${item.scope}`)}</Dd>
        <Dt>{t('apiKey.createdAt')}</Dt>
        <Dd>{item.createdAt}</Dd>
        <Dt>{t('apiKey.expiresAt')}</Dt>
        <Dd>{item.expiresAt ?? t('apiKey.neverExpires')}</Dd>
        <Dt>{t('apiKey.lastUsedAt')}</Dt>
        <Dd>{item.lastUsedAt ?? t('apiKey.neverUsed')}</Dd>
      </Dl>
      {item.canRevoke && (
        <Button className={fullWidth} size='lg' variant='outline' onClick={onRevoke}>
          {t('apiKeyList.revokeThisKey')}
        </Button>
      )}
    </>
  );
}
