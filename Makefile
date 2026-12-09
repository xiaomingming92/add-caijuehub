.PHONY: test demo pack-vscode publish-npm publish-vscode

test:
	npm test

demo:
	npm run demo

pack-vscode:
	cd examples/vscode-dsl && npx @vscode/vsce package

publish-npm:
	npm publish --access public

publish-vscode:
	cd examples/vscode-dsl && npx @vscode/vsce publish
