declare module 'sql.js' {
  export interface BindParams {
    [key: string]: number | string | Uint8Array | null;
  }
  export interface ParamsObject {
    [key: string]: number | string | Uint8Array | null;
  }
  export class Statement {
    bind(values: BindParams | (number | string | Uint8Array | null)[]): boolean;
    step(): boolean;
    getAsObject(): Record<string, number | string | Uint8Array | null>;
    free(): boolean;
  }
  export class Database {
    constructor(data?: Uint8Array | number[]);
    run(sql: string, params?: BindParams | (number | string | null)[]): void;
    exec(sql: string): unknown;
    prepare(sql: string): Statement;
    export(): Uint8Array;
    close(): void;
  }
  export interface SqlJsStatic {
    Database: typeof Database;
  }
  export default function initSqlJs(config?: { locateFile?: (file: string) => string }): Promise<SqlJsStatic>;
}
