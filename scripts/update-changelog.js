#!/usr/bin/env node

import * as readline from 'readline';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CHANGELOG_PATH = path.join(__dirname, '..', 'CHANGELOG.md');
const PACKAGE_PATH = path.join(__dirname, '..', 'package.json');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

function readFile(filePath) {
  return fs.readFileSync(filePath, 'utf-8');
}

function writeFile(filePath, content) {
  fs.writeFileSync(filePath, content, 'utf-8');
}

function getCurrentDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseVersion(version) {
  const parts = version.split('.').map(Number);
  return { major: parts[0], minor: parts[1], patch: parts[2] };
}

function bumpVersion(version, type) {
  const v = parseVersion(version);
  switch (type) {
    case 'major':
      return `${v.major + 1}.0.0`;
    case 'minor':
      return `${v.major}.${v.minor + 1}.0`;
    case 'patch':
      return `${v.major}.${v.minor}.${v.patch + 1}`;
    default:
      return version;
  }
}

function updatePackageVersion(newVersion) {
  const packageJson = JSON.parse(readFile(PACKAGE_PATH));
  packageJson.version = newVersion;
  writeFile(PACKAGE_PATH, JSON.stringify(packageJson, null, 2) + '\n');
  return packageJson.version;
}

function getCurrentVersion() {
  const packageJson = JSON.parse(readFile(PACKAGE_PATH));
  return packageJson.version;
}

function ensureUnreleasedSection(changelog) {
  const unreleasedHeader = '## [Unreleased]';
  const unreleasedIndex = changelog.indexOf(unreleasedHeader);

  if (unreleasedIndex === -1) {
    // Find where to insert Unreleased section (after the intro, before first version)
    const firstVersionMatch = changelog.match(/\n## \[[\d.]+\]/);
    if (firstVersionMatch) {
      const insertIndex = firstVersionMatch.index;
      const before = changelog.substring(0, insertIndex);
      const after = changelog.substring(insertIndex);
      return before + '\n' + unreleasedHeader + '\n' + after;
    } else {
      // No versions yet, add at the end
      return changelog + '\n' + unreleasedHeader + '\n';
    }
  }

  return changelog;
}

function addChangeToUnreleased(changelog, changeType, description) {
  changelog = ensureUnreleasedSection(changelog);

  const unreleasedHeader = '## [Unreleased]';
  const unreleasedIndex = changelog.indexOf(unreleasedHeader);

  if (unreleasedIndex === -1) {
    throw new Error('Could not find Unreleased section');
  }

  // Find the next version section or end of file
  const afterUnreleased = changelog.substring(unreleasedIndex + unreleasedHeader.length);
  const nextVersionMatch = afterUnreleased.match(/\n## \[[\d.]+\]/);
  const nextSectionIndex = nextVersionMatch ?
    unreleasedIndex + unreleasedHeader.length + nextVersionMatch.index :
    changelog.length;

  const unreleasedSection = changelog.substring(
    unreleasedIndex + unreleasedHeader.length,
    nextSectionIndex
  );

  // Check if the change type section exists
  const sectionHeader = `### ${changeType}`;
  const sectionIndex = unreleasedSection.indexOf(sectionHeader);

  let updatedUnreleasedSection;

  if (sectionIndex === -1) {
    // Add new section with the change
    // Find where to insert (maintain order: Added, Changed, Fixed, Removed)
    const sectionOrder = ['Added', 'Changed', 'Fixed', 'Removed'];
    const currentTypeIndex = sectionOrder.indexOf(changeType);

    let insertPosition = 0;
    for (let i = currentTypeIndex + 1; i < sectionOrder.length; i++) {
      const nextSection = `### ${sectionOrder[i]}`;
      const pos = unreleasedSection.indexOf(nextSection);
      if (pos !== -1) {
        insertPosition = pos;
        break;
      }
    }

    if (insertPosition === 0) {
      // Add at the end of unreleased section
      updatedUnreleasedSection = unreleasedSection.trimEnd() +
        `\n\n${sectionHeader}\n- ${description}\n`;
    } else {
      // Insert before next section
      updatedUnreleasedSection =
        unreleasedSection.substring(0, insertPosition) +
        `${sectionHeader}\n- ${description}\n\n` +
        unreleasedSection.substring(insertPosition);
    }
  } else {
    // Add to existing section
    const sectionStart = sectionIndex + sectionHeader.length;
    const nextSectionMatch = unreleasedSection.substring(sectionStart).match(/\n### /);
    const sectionEnd = nextSectionMatch ?
      sectionStart + nextSectionMatch.index :
      unreleasedSection.length;

    const sectionContent = unreleasedSection.substring(sectionStart, sectionEnd);
    const updatedSectionContent = sectionContent.trimEnd() + `\n- ${description}\n`;

    updatedUnreleasedSection =
      unreleasedSection.substring(0, sectionStart) +
      updatedSectionContent +
      unreleasedSection.substring(sectionEnd);
  }

  return changelog.substring(0, unreleasedIndex + unreleasedHeader.length) +
    updatedUnreleasedSection +
    changelog.substring(nextSectionIndex);
}

function releaseVersion(changelog, version) {
  const unreleasedHeader = '## [Unreleased]';
  const date = getCurrentDate();
  const newVersionHeader = `## [${version}] - ${date}`;

  changelog = ensureUnreleasedSection(changelog);

  const unreleasedIndex = changelog.indexOf(unreleasedHeader);
  if (unreleasedIndex === -1) {
    throw new Error('Could not find Unreleased section');
  }

  // Find the next version section
  const afterUnreleased = changelog.substring(unreleasedIndex + unreleasedHeader.length);
  const nextVersionMatch = afterUnreleased.match(/\n## \[[\d.]+\]/);
  const nextSectionIndex = nextVersionMatch ?
    unreleasedIndex + unreleasedHeader.length + nextVersionMatch.index :
    changelog.length;

  const unreleasedContent = changelog.substring(
    unreleasedIndex + unreleasedHeader.length,
    nextSectionIndex
  ).trim();

  if (!unreleasedContent || unreleasedContent.length === 0) {
    console.log('\n⚠️  Warning: Unreleased section is empty. Nothing to release.');
    return changelog;
  }

  // Replace Unreleased with new version, add empty Unreleased section
  const before = changelog.substring(0, unreleasedIndex);
  const after = changelog.substring(nextSectionIndex);

  return before +
    unreleasedHeader + '\n\n' +
    newVersionHeader + '\n' +
    unreleasedContent + '\n' +
    after;
}

async function main() {
  const isRelease = process.argv.includes('--release');

  console.log('\n📝 Changelog Update Tool\n');

  if (!fs.existsSync(CHANGELOG_PATH)) {
    console.error('❌ Error: CHANGELOG.md not found');
    rl.close();
    process.exit(1);
  }

  let changelog = readFile(CHANGELOG_PATH);
  const currentVersion = getCurrentVersion();

  if (isRelease) {
    console.log(`Current version: ${currentVersion}\n`);

    const bumpType = await question('Bump version? (major/minor/patch/none): ');

    let newVersion = currentVersion;
    if (bumpType && bumpType !== 'none' && ['major', 'minor', 'patch'].includes(bumpType.toLowerCase())) {
      newVersion = bumpVersion(currentVersion, bumpType.toLowerCase());
      console.log(`\n📦 Bumping version: ${currentVersion} → ${newVersion}`);
      updatePackageVersion(newVersion);
    }

    console.log(`\n🚀 Releasing version ${newVersion}...`);
    changelog = releaseVersion(changelog, newVersion);
    writeFile(CHANGELOG_PATH, changelog);

    console.log(`\n✅ Successfully released version ${newVersion}!`);
    console.log(`\nNext steps:`);
    console.log(`  1. Review the changes in CHANGELOG.md`);
    console.log(`  2. Commit the changes: git add . && git commit -m "Release v${newVersion}"`);
    console.log(`  3. Create a tag: git tag v${newVersion}`);
    console.log(`  4. Push: git push && git push --tags\n`);
  } else {
    console.log('What type of change? (added/changed/fixed/removed)');
    const changeType = await question('Type: ');

    const validTypes = ['added', 'changed', 'fixed', 'removed'];
    if (!validTypes.includes(changeType.toLowerCase())) {
      console.error('\n❌ Error: Invalid change type. Must be: added, changed, fixed, or removed');
      rl.close();
      process.exit(1);
    }

    const description = await question('\nDescribe the change: ');

    if (!description || description.trim().length === 0) {
      console.error('\n❌ Error: Description cannot be empty');
      rl.close();
      process.exit(1);
    }

    // Capitalize first letter of type
    const formattedType = changeType.charAt(0).toUpperCase() + changeType.slice(1).toLowerCase();

    console.log(`\n📝 Adding to changelog...`);
    changelog = addChangeToUnreleased(changelog, formattedType, description.trim());
    writeFile(CHANGELOG_PATH, changelog);

    console.log(`\n✅ Successfully added change to CHANGELOG.md!`);
    console.log(`\nChange added under "Unreleased" → "${formattedType}"`);
    console.log(`\nRun "npm run changelog:release" when ready to release a version.\n`);
  }

  rl.close();
}

main().catch(error => {
  console.error('\n❌ Error:', error.message);
  rl.close();
  process.exit(1);
});
