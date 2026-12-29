import { test, expect } from 'bun:test'
import { mkdtempSync, mkdirSync, copyFileSync, writeFileSync, readFileSync, symlinkSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'

const template = join(import.meta.dir, '../templates/github-actions')
test('only default branch jobs can publish and the build has no identity', () => {
  const workflow = Bun.YAML.parse(readFileSync(join(template, 'deploy-vibetropolis.yml'), 'utf8'))
  const { eligibility, build, publish } = workflow.jobs
  expect(workflow.permissions).toEqual({ contents: 'read' })
  expect(eligibility.if).toContain('github.event.repository.default_branch')
  expect(eligibility.if).toContain("vars.VIBETROPOLIS_ENABLED == 'true'")
  expect(build.needs).toBe('eligibility')
  expect(build.permissions).toBeUndefined()
  expect(publish.needs).toEqual(['eligibility', 'build'])
  for (const job of [eligibility, publish]) expect(job.permissions['id-token']).toBe('write')
  for (const job of [eligibility, build, publish]) {
    for (const step of job.steps) if (step.uses) expect(step.uses).toMatch(/@[a-f0-9]{40}$/)
  }
})

// Exercise the copied script in a separate project. Reject any unexpected request.
const mock = `
import assert from 'node:assert/strict'
import timers from 'node:timers/promises'
import { syncBuiltinESMExports } from 'node:module'
timers.setTimeout = async () => {}
syncBuiltinESMExports()
const mode = process.env.MODE
const api = 'https://vibetropolis.com/api/games/sample'
let submitted = false, sent = false
globalThis.fetch = async (url, opts) => {
  assert.equal(opts.redirect, 'error')
  if (url instanceof URL) {
    assert.equal(url.searchParams.get('audience'), api)
    assert.equal(opts.headers.Authorization, 'Bearer runner')
    return Response.json({value: 'proof'})
  }
  if (url === 'https://vibetropolis.com/games/list.json') {
    assert.equal(opts.headers, undefined)
    return Response.json([{id:'sample', community:true, release:{version:mode === 'stale' ? 2 : 3}}])
  }
  assert.equal(opts.headers.Authorization, url === api + '/oidc' ? 'Bearer proof' : 'Bearer grant')
  if (url === api + '/oidc') return Response.json({token:'grant'})
  if (url === api && !submitted) return Response.json({
    activeVersion:2, status:mode === 'pending' ? 'held' : 'live',
    automation:{alreadySubmitted:mode === 'duplicate', nextAvailableAt:mode === 'limit' ? 123456 : null}
  })
  if (url === api + '/uploads') {
    const {files} = JSON.parse(opts.body)
    assert.deepEqual(files.map(f => f.name), ['build/a.bin','build/index.html'])
    assert.equal(files[0].parts.length, 2)
    return Response.json({upload:'abc', received:['0-0','1-0'], submitted:mode === 'identical'})
  }
  if (url === api + '/uploads/abc/0/1') {
    assert.equal(opts.method, 'PUT')
    assert.equal(opts.body.length, 1)
    sent = true
    return Response.json({})
  }
  if (url === api + '/versions') {
    assert(sent)
    assert.deepEqual(JSON.parse(opts.body), {upload:'abc',from:2,request:'abc',rights:true,terms:'1'})
    submitted = true
    return Response.json({candidateVersion:3, status:'queued'})
  }
  if (url === api && submitted) return Response.json({
    candidateVersion:mode === 'superseded' ? 4 : 3, activeVersion:3, status:mode === 'manual' ? 'escalated' : 'live'
  })
  throw Error('Unexpected request')
}
`

test('offline creator project validates, gates, resumes chunks and verifies the exact release', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'gamekit-'))
  try {
    mkdirSync(join(cwd, '.github'))
    mkdirSync(join(cwd, 'dist'))
    copyFileSync(join(template, 'publish.mjs'), join(cwd, '.github/publish.mjs'))
    writeFileSync(join(cwd, 'mock.mjs'), mock)
    function run(command, mode, expected, status = 0) {
      const result = spawnSync('node', ['--import', './mock.mjs', '.github/publish.mjs', command], {
        cwd, timeout: 5000, encoding:'utf8', env:{
          PATH:process.env.PATH, GAME_ID:'sample', MODE:mode, GITHUB_SHA:'a'.repeat(40),
          ACTIONS_ID_TOKEN_REQUEST_URL:'https://example.invalid', ACTIONS_ID_TOKEN_REQUEST_TOKEN:'runner',
          GITHUB_STEP_SUMMARY:'summary', GITHUB_OUTPUT:'output', FROM_VERSION:mode === 'changed' ? '1' : '2'
        }
      })
      expect(result.stdout + result.stderr).toContain(expected)
      expect(result.status).toBe(status)
      if (mode !== 'success') expect(result.stdout).not.toContain('Verified public')
    }
    run('validate','','Missing or empty',1)
    writeFileSync(join(cwd,'dist/index.html'),'play')
    writeFileSync(join(cwd,'dist/a.bin'),Buffer.alloc(1048577))
    run('validate','','Validated 2 files')
    run('check','limit','Deferred')
    run('check','pending','Waiting')
    run('check','duplicate','Skipped')
    run('check','','Ready')
    expect(readFileSync(join(cwd,'output'),'utf8')).toBe('version=2\n')
    run('submit','changed','Live version changed',1)
    run('submit','identical','Skipped')
    run('submit','manual','Release remains private',1)
    run('submit','superseded','Review superseded',1)
    run('submit','stale','missing from the public catalogue',1)
    run('submit','success','Verified public v3')
    symlinkSync('../mock.mjs',join(cwd,'dist/link'))
    run('validate','','Only regular files',1)
  } finally {
    rmSync(cwd,{recursive:true,force:true})
  }
})
