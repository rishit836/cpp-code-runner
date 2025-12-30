import * as vscode from 'vscode';
import * as path from 'path';

let cppRunnerTerminal: vscode.Terminal | undefined;

export function activate(context: vscode.ExtensionContext) {
	const disposable = vscode.commands.registerCommand('cpp-runner.runCpp', async () => {
		const editor = vscode.window.activeTextEditor;
		if (!editor) {
			void vscode.window.showErrorMessage('No active editor found. Please open a C++ file first.');
			return;
		}

		const document = editor.document;
		const saved = await document.save();
		if (!saved) {
			void vscode.window.showErrorMessage('Failed to save the active file. Aborting run.');
			return;
		}

		const filePath = document.fileName;
		const directory = path.dirname(filePath);
		const fullName = path.basename(filePath);
		const nameWithoutExt = path.parse(filePath).name;

		const quotedDirectory = `"${directory}"`;
		const quotedFullName = `"${fullName}"`;
		const quotedOutputName = `"${nameWithoutExt}"`;
		const quotedExePath = `".\\${nameWithoutExt}.exe"`;

		// Use cmd.exe so `&&` works even when VS Code's default shell is Windows PowerShell 5.1.
		const command = `cd /d ${quotedDirectory} && g++ ${quotedFullName} -o ${quotedOutputName} && ${quotedExePath}`;

		const terminalName = 'C++ Runner';
		let terminal = cppRunnerTerminal;
		if (!terminal) {
			terminal = vscode.window.createTerminal({
				name: terminalName,
				shellPath: process.env.ComSpec ?? 'cmd.exe',
			});
			cppRunnerTerminal = terminal;
		}

		terminal.show(true);
		terminal.sendText(command, true);
	});

	context.subscriptions.push(disposable);

	context.subscriptions.push(
		vscode.window.onDidCloseTerminal(t => {
			if (t === cppRunnerTerminal) {
				cppRunnerTerminal = undefined;
			}
		}),
	);
}

// This method is called when your extension is deactivated
export function deactivate() {}
