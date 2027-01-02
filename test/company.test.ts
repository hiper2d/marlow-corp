// Who is still in the staff photo on the company's page (shared/company.ts).
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { visit } from '../shared/company.ts'

test('one person is missing from the staff photo for whoever comes back on another day or after a test, and stays missing', () => {
  const first = visit(null, 'Mon', 0)
  assert.ok(!first.gone); assert.ok(!visit(first, 'Mon', 0).gone, 'looking twice changes nothing')
  assert.ok(visit(first, 'Tue', 0).gone); assert.ok(visit(first, 'Mon', 1).gone)
  assert.ok(!visit(null, 'Mon', 3).gone, 'whoever took the test before has never seen the photo')
  assert.ok(visit(visit(first, 'Mon', 1), 'Mon', 0).gone, 'also after the answers were deleted')
})
