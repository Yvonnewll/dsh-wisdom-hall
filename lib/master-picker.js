import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const run = promisify(execFile)

export async function pickMasterSource({ foldersOnly = false } = {}) {
	if (process.platform !== 'darwin') {
		throw Object.assign(new Error(foldersOnly ? '当前系统暂不支持本机文件夹选择器。' : '请使用文件选择表单选择文件夹或 ZIP。'), { status: 501 })
	}
	const script = [
		'ObjC.import("AppKit")',
		'const panel = $.NSOpenPanel.openPanel',
		`panel.canChooseFiles = ${!foldersOnly}`,
		'panel.canChooseDirectories = true',
		'panel.allowsMultipleSelection = false',
		...(foldersOnly ? [] : ['panel.allowedFileTypes = ["zip"]']),
		`panel.message = "${foldersOnly ? '选择对话记录保存文件夹' : '选择一个 Skill 文件夹或 ZIP 文件'}"`,
		'panel.prompt = "选择"',
		'$.NSApplication.sharedApplication.activateIgnoringOtherApps(true)',
		'if (panel.runModal === 1) ObjC.unwrap(panel.URL.path); else "";',
	].join('\n')
	try {
		const { stdout } = await run('/usr/bin/osascript', ['-l', 'JavaScript', '-e', script], { timeout: 120000, maxBuffer: 16384 })
		return stdout.trim() || null
	} catch (error) {
		throw Object.assign(new Error(foldersOnly ? '无法打开本机文件夹选择窗口，请重试。' : '无法打开本机选择窗口，请使用文件选择表单。'), { status: 501, cause: error })
	}
}
