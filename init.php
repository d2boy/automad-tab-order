<?php
/**
 * Dashboard Tab Order for Automad.
 *
 * Loaded by Composer (autoload.files) on every request. Adds the tab order
 * script to the dashboard HTML, so no changes to the Automad core are needed.
 *
 * @license MIT
 */

namespace D2boy\DashboardTabOrder;

if (PHP_SAPI === 'cli' || defined(__NAMESPACE__ . '\\LOADED')) {
	return;
}

const LOADED = true;

/**
 * Insert the script tag into the dashboard document head.
 *
 * Automad sends the whole response at once with exit($output), so the
 * output buffer receives the complete document in a single chunk.
 *
 * @param string $output the buffered output
 * @return string the modified output
 */
function inject(string $output): string {
	if (!defined('AM_REQUEST') || !defined('AM_PAGE_DASHBOARD') || !defined('AM_BASE_DIR') || !defined('AM_BASE_URL')) {
		return $output;
	}

	if (strpos(AM_REQUEST, AM_PAGE_DASHBOARD) !== 0 || strpos($output, '<am-root') === false) {
		return $output;
	}

	$file = __DIR__ . '/dist/tab-order.js';
	$baseDir = rtrim(str_replace('\\', '/', AM_BASE_DIR), '/');
	$path = str_replace('\\', '/', $file);

	if (!is_readable($file) || strpos($path, $baseDir . '/') !== 0) {
		return $output;
	}

	$url = AM_BASE_URL . substr($path, strlen($baseDir)) . '?m=' . intval(filemtime($file));
	$tag = '<script src="' . htmlspecialchars($url) . '"></script>';
	$pos = stripos($output, '</head>');

	if ($pos === false) {
		return $output;
	}

	return substr_replace($output, $tag . "\n", $pos, 0);
}

ob_start(__NAMESPACE__ . '\\inject');
