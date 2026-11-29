import {
  Button,
  Heading,
  HeadingTitle,
  Table,
  TableBody,
  TableCell,
  TableColHeader,
  TableContainer,
  TableHead,
  TableRow,
  TableRowHeader,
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
import type {
  ApiKeyListDesktopContent,
  ApiKeyListDesktopViewModel,
} from './ApiKeyListDesktopViewModel';

const nowrap = css({ whiteSpace: 'nowrap' });

export function ApiKeyListDesktopView({
  content,
  revokeDialog,
  notice,
  onCreate,
}: ApiKeyListDesktopViewModel) {
  const { t } = useTranslation();
  return (
    <div className={stack({ gap: '24' })}>
      <div className={flex({ wrap: 'wrap', align: 'center', justify: 'space-between', gap: '16' })}>
        <Heading size='32'>
          <HeadingTitle level='h1'>{t('apiKeyList.title')}</HeadingTitle>
        </Heading>
        <Button size='md' variant='solid-fill' onClick={onCreate}>
          {t('apiKeyList.create')}
        </Button>
      </div>
      <ApiKeyListNotice notice={notice} />
      <Content content={content} />
      <RevokeDialogView dialog={revokeDialog} />
    </div>
  );
}

function Content({ content }: { content: ApiKeyListDesktopContent }) {
  const { t } = useTranslation();
  if (content.type !== 'ready') return <ApiKeyListUnavailableView state={content} />;

  const { filter, rows, totalCount, onRevoke } = content;
  return (
    <>
      <ApiKeyListFilterForm filter={filter} />
      <ApiKeyListCount total={totalCount} shown={rows.length} />
      {rows.length === 0 ? (
        <p>{t('apiKeyList.noMatch')}</p>
      ) : (
        <TableContainer rowHoverHighlight={true}>
          <Table width='full'>
            <TableHead>
              <TableRow>
                <TableColHeader>{t('apiKey.name')}</TableColHeader>
                <TableColHeader>{t('apiKey.key')}</TableColHeader>
                <TableColHeader>{t('apiKey.scope')}</TableColHeader>
                <TableColHeader>{t('apiKey.status')}</TableColHeader>
                <TableColHeader>{t('apiKey.createdAt')}</TableColHeader>
                <TableColHeader>{t('apiKey.expiresAt')}</TableColHeader>
                <TableColHeader>{t('apiKey.lastUsedAt')}</TableColHeader>
                <TableColHeader>{t('apiKey.actions')}</TableColHeader>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id}>
                  <TableRowHeader>{row.name}</TableRowHeader>
                  <TableCell className={css({ fontFamily: 'mono' })}>{row.maskedKey}</TableCell>
                  <TableCell className={nowrap}>{t(`apiKey.scopes.${row.scope}`)}</TableCell>
                  <TableCell className={nowrap}>
                    <ApiKeyStatusChip status={row.status} />
                  </TableCell>
                  <TableCell>{row.createdAt}</TableCell>
                  <TableCell>{row.expiresAt ?? t('apiKey.neverExpires')}</TableCell>
                  <TableCell>{row.lastUsedAt ?? t('apiKey.neverUsed')}</TableCell>
                  <TableCell>
                    {row.canRevoke && (
                      <Button
                        size='xs'
                        variant='outline'
                        aria-label={t('apiKeyList.revokeKey', { name: row.name })}
                        onClick={() => onRevoke(row.id)}
                      >
                        {t('apiKeyList.revoke')}
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </>
  );
}
