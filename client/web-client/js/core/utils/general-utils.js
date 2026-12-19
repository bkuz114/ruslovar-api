/**
 * @file general-utils.js
 * @description
 * General-purpose utility functions that provide reusable functionality
 * across the application but do not belong to a more specialized utility
 * module.
 *
 * This module serves as a collection of broadly applicable helpers that
 * support common application development tasks. Functions should remain
 * independent, reusable, and sufficiently generic to avoid coupling to
 * specific application features or business logic.
 *
 * Utilities with a clear domain-specific purpose should be placed in
 * their respective specialized modules rather than added here.
 *
 * @module general-utils
 */

// ---------------------------------------------------------------------------
// Deep merging — plain-object only
//
// Public:  deepMergePlainObjects(target, ...sources)
// Helpers: isPlainObject, shallowCopy, mergeInto
//
// These four functions are a self-contained unit. The helpers are not
// exported and should not be used elsewhere in this file — they assume
// the input checks done by deepMergePlainObjects. If you need a plain-object
// check or a shallow copy outside of a deep merge, write a local one rather
// than reaching into this block.
// ---------------------------------------------------------------------------

/**
 * Recursively merges plain objects. Later sources override earlier ones.
 * Neither the target nor any source is mutated; a new object is returned.
 *
 * Only plain objects (prototype is Object.prototype or null) are accepted.
 * Arrays are replaced, not concatenated. Dates, RegExps, Maps, Sets, class
 * instances, functions, and circular references cause a TypeError rather
 * than being copied by reference — if you need to merge those, this is the
 * wrong function.
 *
 * @example
 * const base = { en: { greeting: 'Hello', farewell: 'Bye' } };
 * const extra = { en: { greeting: 'Hi' }, ru: { greeting: 'Привет' } };
 * deepMergePlainObjects(base, extra);
 * // => { en: { greeting: 'Hi', farewell: 'Bye' }, ru: { greeting: 'Привет' } }
 *
 * @example
 * // Arrays are replaced, not merged:
 * deepMergePlainObjects({ list: [1, 2] }, { list: [3] });
 * // => { list: [3] }
 *
 * @param {object} target - Base plain object.
 * @param {...object} sources - Plain objects to merge in, left to right.
 * @returns {object} A new plain object.
 * @throws {TypeError} If target or any source is not a plain object, or if
 *   any source is null/undefined, or if a circular reference is encountered.
 */
export function deepMergePlainObjects(target, ...sources) {
    if (!isPlainObject(target)) {
        throw new TypeError('deepMergePlainObjects: target must be a plain object');
    }

    // Track objects already visited so cycles are detected rather than
    // recursed into forever.
    const seen = new WeakSet();
    seen.add(target);

    let result = shallowCopy(target);

    for (const source of sources) {
        if (source === null || source === undefined) {
            throw new TypeError('deepMergePlainObjects: source must not be null or undefined');
        }
        if (!isPlainObject(source)) {
            throw new TypeError('deepMergePlainObjects: source must be a plain object');
        }
        result = mergeInto(result, source, seen);
    }

    return result;
}

/**
 * True if value is an object whose prototype is Object.prototype or null.
 * Arrays, Dates, class instances, etc. return false.
 *
 * @param {unknown} value
 * @returns {boolean}
 */
function isPlainObject(value) {
    if (value === null || typeof value !== 'object') return false;
    const proto = Object.getPrototypeOf(value);
    return proto === Object.prototype || proto === null;
}

/**
 * Copies own enumerable string-keyed properties into a new plain object.
 * Skips keys that would pollute Object.prototype when assigned.
 *
 * @param {object} obj
 * @returns {object}
 */
function shallowCopy(obj) {
    const out = Object.getPrototypeOf(obj) === null ? Object.create(null) : {};
    for (const key of Object.keys(obj)) {
        if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
            continue;
        }
        out[key] = obj[key];
    }
    return out;
}

/**
 * Merges source into base, returning a new object.
 *
 * @param {object} base
 * @param {object} source
 * @param {WeakSet<object>} seen - Objects on the current recursion path.
 * @returns {object}
 */
function mergeInto(base, source, seen) {
    if (seen.has(source)) {
        throw new TypeError('deepMergePlainObjects: circular reference detected');
    }
    seen.add(source);

    const result = shallowCopy(base);

    for (const key of Object.keys(source)) {
        if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
            continue;
        }

        const sourceVal = source[key];
        const baseVal = result[key];

        if (Array.isArray(sourceVal)) {
            // Arrays replace wholesale. A caller wanting concatenation or
            // element-wise merge needs different semantics than this function.
            result[key] = sourceVal.slice();
            continue;
        }

        if (isPlainObject(sourceVal)) {
            // Recurse. If baseVal isn't a plain object, start from an empty one
            // so the source subtree is copied rather than merged into a non-object.
            const nextBase = isPlainObject(baseVal) ? baseVal : {};
            result[key] = mergeInto(nextBase, sourceVal, seen);
            continue;
        }

        if (sourceVal !== null && typeof sourceVal === 'object') {
            // Non-plain object (Date, RegExp, Map, class instance, etc.).
            throw new TypeError(
                `deepMergePlainObjects: unsupported value at key "${key}" — ` +
                `only plain objects, arrays, and primitives are allowed`
            );
        }

        result[key] = sourceVal;
    }

    seen.delete(source);
    return result;
}