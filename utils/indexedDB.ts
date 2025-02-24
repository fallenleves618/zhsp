export class indexedDBUtil {
  private dbName: string;
  private storeName: string;
  private db: IDBDatabase | null = null;

  constructor(dbName: string, storeName: string) {
    this.dbName = dbName;
    this.storeName = storeName;
  }

  // 打开数据库
  private async openDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, 1);
      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(this.storeName)) {
          db.createObjectStore(this.storeName);
        }
      };

      request.onsuccess = (event) => {
        this.db = (event.target as IDBOpenDBRequest).result;
        resolve(this.db);
      };
      request.onerror = (event) => {
        reject((event.target as IDBOpenDBRequest).error);
      };
    });
  }

  // 关闭数据库
  private closeDB(): void {
    if (this.db) {
      this.db.close();
      this.db = null;
    }
  }

  // 存储文件
  public async storeFile(key: string, file: ArrayBuffer): Promise<void> {
    const db = await this.openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(this.storeName, "readwrite");
      const store = transaction.objectStore(this.storeName);
      const request = store.put(file, key);

      request.onsuccess = () => {
        resolve();
        this.closeDB();
      };
      request.onerror = (event) => {
        reject((event.target as IDBRequest).error);
        this.closeDB();
      };
    });
  }

  // 读取文件
  public async getFile(key: string): Promise<ArrayBuffer | null> {
    const db = await this.openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(this.storeName, "readonly");
      const store = transaction.objectStore(this.storeName);
      const request = store.get(key);
      request.onsuccess = () => {
        resolve(request.result);
        this.closeDB();
      };
      request.onerror = (event) => {
        reject((event.target as IDBRequest).error);

        this.closeDB();
      };
    });
  }

  // 删除文件
  public async deleteFile(key: string): Promise<void> {
    const db = await this.openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(this.storeName, "readwrite");
      const store = transaction.objectStore(this.storeName);
      const request = store.delete(key);

      request.onsuccess = () => {
        resolve();
        this.closeDB();
      };
      request.onerror = (event) => {
        reject((event.target as IDBRequest).error);
        this.closeDB();
      };
    });
  }
}
