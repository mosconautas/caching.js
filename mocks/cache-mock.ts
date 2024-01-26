import { JestMock } from "@mosconautas/test";
import type {
    ICachingClear,
    ICachingDelete,
    ICachingGetter,
    ICachingHas,
    ICachingSetter,
    ICachingWrapper,
} from "../src";

export class CachingGetterMock extends JestMock implements ICachingGetter {
    get get() {
        return this.that;
    }
}

export class CachingSetterMock extends JestMock implements ICachingSetter {
    get set() {
        return this.that;
    }
}

export class CachingWrapperMock extends JestMock implements ICachingWrapper {
    get wrap() {
        return this.that;
    }
}

export class CachingHasMock extends JestMock implements ICachingHas {
    get has() {
        return this.that;
    }
}

export class CachingDeleteMock extends JestMock implements ICachingDelete {
    get delete() {
        return this.that;
    }
}

export class CachingClearMock extends JestMock implements ICachingClear {
    get clear() {
        return this.that;
    }
}
