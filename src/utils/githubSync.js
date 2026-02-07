const { Octokit } = require('@octokit/rest');
const fs = require('fs');
const path = require('path');

const octokit = new Octokit({
  auth: process.env.GITHUB_TOKEN,
});

const repoName = 'empire-project';
const owner = 'djNaughtyb';

const readFiles = async () => {
  const files = [];
  const root = '/a0/usr/projects/empire';
  const filesToPush = [
    'package.json',
    'package-lock.json',
    '.env.example',
    'src/server.js',
    'src/auth/routes.js',
    'src/auth/controller.js',
    'src/auth/models/User.js',
    'src/stripe/routes.js',
    'src/stripe/controller.js'
  ];

  for (const file of filesToPush) {
    const filePath = path.join(root, file);
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf8');
      files.push({
        path: file,
        content: Buffer.from(content).toString('base64')
      });
    }
  }
  return files;
};

exports.pushToGitHub = async () => {
  try {
    // Create repo
    await octokit.repos.create({
      name: repoName,
      private: true,
      auto_init: true,
    });
    console.log('✅ GitHub repo created:', repoName);
  } catch (error) {
    if (error.status === 422) {
      console.log('⚠️ Repo already exists, continuing to push files...');
    } else {
      console.error('❌ Failed to create repo:', error.message);
      throw error;
    }
  }

  const files = await readFiles();

  // Push files
  for (const file of files) {
    try {
      await octokit.repos.createOrUpdateFileContents({
        owner,
        repo: repoName,
        path: file.path,
        message: `feat: add ${file.path}`,
        content: file.content,
      });
      console.log(`✅ Pushed: ${file.path}`);
    } catch (error) {
      console.error(`❌ Failed to push ${file.path}:`, error.message);
    }
  }

  console.log('🎉 EMPIRE backend pushed to GitHub!');
};
