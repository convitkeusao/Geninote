/** "Dữ liệu & sao lưu": Google Drive, in the style of "04 · Cá nhân". */
import React from 'react';
import {
  CloudDownload,
  CloudUpload,
  UserRound,
} from '../../../components/icons/icons';
import { LinkGroup } from '../../../components/ui/LinkGroup';
import { PageHeader } from '../../../components/ui/PageHeader';

export default function DataPage(p: {
  /** Undefined when this phone cannot reach Google. */
  google?: {
    account: string | null;
    /** "Lần gần nhất: …" */
    detail: string;
    busy: boolean;
    connect: () => void;
    backup: () => void;
    /** Opens the list of backups. */
    backups: () => void;
    disconnect: () => void;
  };
  back: () => void;
}) {
  const { google } = p;
  const free = (action: () => void) => (google?.busy ? undefined : action);
  return (
    <>
      <PageHeader title="Dữ liệu & sao lưu" back={p.back} />
      {google && (
        <LinkGroup
          title="Google Drive"
          rows={[
            {
              icon: CloudUpload,
              title: 'Sao lưu lên Google Drive',
              detail: google.detail,
              chevron: false,
              onPress: free(google.account ? google.backup : google.connect),
            },
            ...(google.account
              ? [
                  {
                    icon: CloudDownload,
                    title: 'Các bản sao lưu',
                    detail: 'Xem, khôi phục hoặc xóa',
                    onPress: google.backups,
                  },
                  {
                    icon: UserRound,
                    title: 'Hủy liên kết',
                    detail: google.account,
                    chevron: false,
                    onPress: free(google.disconnect),
                  },
                ]
              : []),
          ]}
        />
      )}
    </>
  );
}
