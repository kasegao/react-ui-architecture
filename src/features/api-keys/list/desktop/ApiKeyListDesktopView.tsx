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
  return (
    <div className={stack({ gap: '24' })}>
      <div className={flex({ wrap: 'wrap', align: 'center', justify: 'space-between', gap: '16' })}>
        <Heading size='32'>
          <HeadingTitle level='h1'>APIキー</HeadingTitle>
        </Heading>
        <Button size='md' variant='solid-fill' onClick={onCreate}>
          APIキーを発行
        </Button>
      </div>
      <ApiKeyListNotice notice={notice} />
      <Content content={content} />
      <RevokeDialogView dialog={revokeDialog} />
    </div>
  );
}

function Content({ content }: { content: ApiKeyListDesktopContent }) {
  if (content.type !== 'ready') return <ApiKeyListUnavailableView state={content} />;

  const { filter, rows, totalCount, onRevoke } = content;
  return (
    <>
      <ApiKeyListFilterForm filter={filter} />
      <ApiKeyListCount total={totalCount} shown={rows.length} />
      {rows.length === 0 ? (
        <p>条件に一致するAPIキーはありません。</p>
      ) : (
        <TableContainer rowHoverHighlight={true}>
          <Table width='full'>
            <TableHead>
              <TableRow>
                <TableColHeader>名前</TableColHeader>
                <TableColHeader>キー</TableColHeader>
                <TableColHeader>権限</TableColHeader>
                <TableColHeader>状態</TableColHeader>
                <TableColHeader>作成日</TableColHeader>
                <TableColHeader>有効期限</TableColHeader>
                <TableColHeader>最終使用日</TableColHeader>
                <TableColHeader>操作</TableColHeader>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id}>
                  <TableRowHeader>{row.name}</TableRowHeader>
                  <TableCell className={css({ fontFamily: 'mono' })}>{row.maskedKey}</TableCell>
                  <TableCell className={nowrap}>{row.scopeLabel}</TableCell>
                  <TableCell className={nowrap}>
                    <ApiKeyStatusChip status={row.status} />
                  </TableCell>
                  <TableCell>{row.createdAt}</TableCell>
                  <TableCell>{row.expiresAt}</TableCell>
                  <TableCell>{row.lastUsedAt}</TableCell>
                  <TableCell>
                    {row.canRevoke && (
                      <Button
                        size='xs'
                        variant='outline'
                        aria-label={`${row.name}を失効`}
                        onClick={() => onRevoke(row.id)}
                      >
                        失効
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
