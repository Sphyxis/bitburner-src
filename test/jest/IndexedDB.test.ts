import { load, save } from "../../src/db";

const originalIndexedDB = Object.getOwnPropertyDescriptor(window, "indexedDB");

afterEach(() => {
  if (originalIndexedDB) Object.defineProperty(window, "indexedDB", originalIndexedDB);
  else Reflect.deleteProperty(window, "indexedDB");
});

function mockConnection(transaction?: IDBTransaction) {
  const db = { close: jest.fn(), transaction: jest.fn(() => transaction) };
  const request = {
    result: db,
    get error() {
      throw new DOMException("The open request is pending", "InvalidStateError");
    },
  } as unknown as IDBOpenDBRequest;
  Object.defineProperty(window, "indexedDB", { configurable: true, value: { open: () => request } });
  return { db, request };
}

test("Load closes its connection while allowing its read transaction to finish", async () => {
  const read = { result: "save data" } as IDBRequest;
  const transaction = { objectStore: () => ({ get: () => read }) } as unknown as IDBTransaction;
  const { db, request } = mockConnection(transaction);

  const loading = load();
  request.onsuccess?.(new Event("success"));
  await Promise.resolve();

  expect(db.transaction).toHaveBeenCalledWith("savestring", "readonly", undefined);
  expect(db.close).toHaveBeenCalledTimes(1);
  read.onsuccess?.(new Event("success"));
  await expect(loading).resolves.toBe("save data");
});

test("Save closes its connection and waits for the write transaction to commit", async () => {
  const put = jest.fn();
  const transaction = { objectStore: () => ({ put }) } as unknown as IDBTransaction;
  const { db, request } = mockConnection(transaction);
  const finished = jest.fn();

  const saving = save("save data").then(finished);
  request.onsuccess?.(new Event("success"));
  await Promise.resolve();

  expect(db.transaction).toHaveBeenCalledWith("savestring", "readwrite", { durability: "strict" });
  expect(db.close).toHaveBeenCalledTimes(1);
  expect(put).toHaveBeenCalledWith("save data", "save");
  expect(finished).not.toHaveBeenCalled();
  transaction.oncomplete?.(new Event("complete"));
  await saving;
  expect(finished).toHaveBeenCalledTimes(1);
});

test("A blocked open rejects promptly and closes any connection delivered later", async () => {
  const { db, request } = mockConnection();
  const loading = load();

  request.onblocked?.(new Event("blocked") as IDBVersionChangeEvent);
  await expect(loading).rejects.toThrow("Database in use by another tab");

  request.onsuccess?.(new Event("success"));
  expect(db.close).toHaveBeenCalledTimes(1);
  expect(db.transaction).not.toHaveBeenCalled();
});
