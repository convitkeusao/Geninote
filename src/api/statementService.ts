import { NativeModules } from 'react-native';
import type { Statement } from '../utils/statement';
import { statementFile, statementPages } from '../utils/statementPdf';

const native = () => NativeModules.FinanceStatement;

export const canSharePdf = () => !!native();
export const sharePdf = (value: Statement, today: string): Promise<null> =>
  native().share(
    statementFile(value),
    JSON.stringify(statementPages(value, today)),
  );
