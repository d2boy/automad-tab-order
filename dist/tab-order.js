/**
 * Порядок вкладок редактора страницы в панели Automad
 * («Настройки», «Содержание», «Кастомизация», «Файлы»).
 *
 * Кнопка в строке вкладок открывает окно со списком вкладок. Список
 * перетаскивается с помощью sortable-tree — той же библиотеки и того же
 * оформления, что у дерева страниц в боковой панели.
 *
 * Порядок хранится в localStorage этого браузера. Первая вкладка
 * открывается по умолчанию. Скрипт подключает к панели init.php пакета.
 *
 * @license MIT
 */
(() => {
	const STORAGE_PREFIX = 'am-tab-order:';
	const MODAL_ID = 'am-tab-order-modal';
	const DONE = 'amTabOrder';

	// Классы дерева страниц в панели (Nn в automad/dist/build/admin/index.js).
	const TREE_STYLES = {
		tree: 'am-c-tree',
		node: 'am-c-tree__node',
		nodeHover: 'am-c-tree__node--hover',
		nodeDragging: 'am-c-tree__node--dragging',
		nodeDropBefore: 'am-c-tree__node--drop-before',
		nodeDropInside: 'am-c-tree__node--drop-inside',
		nodeDropAfter: 'am-c-tree__node--drop-after',
		label: 'am-c-tree__label',
		subnodes: 'am-c-tree__subnodes',
		collapse: 'am-c-tree__collapse',
	};

	const ICONS = {
		settings: 'sliders',
		text: 'file-richtext',
		customizations: 'code-slash',
		files: 'folder2',
	};

	const I18N = {
		ru: {
			button: 'Порядок вкладок',
			help: 'Перетащи вкладки в нужном порядке. Первая открывается по умолчанию. Порядок запоминается в этом браузере.',
			reset: 'Сбросить',
			close: 'Закрыть',
		},
		en: {
			button: 'Tab order',
			help: 'Drag the tabs into the order you want. The first tab opens by default. The order is saved in this browser.',
			reset: 'Reset',
			close: 'Close',
		},
	};

	const TEXT =
		I18N[(document.documentElement.lang || 'en').slice(0, 2).toLowerCase()] ||
		I18N.en;

	const sectionOf = (link) => link.getAttribute('am-section');

	const escapeHtml = (str) =>
		str.replace(
			/[&<>"']/g,
			(c) =>
				({
					'&': '&amp;',
					'<': '&lt;',
					'>': '&gt;',
					'"': '&quot;',
					"'": '&#39;',
				})[c]
		);

	const load = (key) => {
		try {
			const order = JSON.parse(localStorage.getItem(key) || '[]');

			return Array.isArray(order) ? order : [];
		} catch {
			return [];
		}
	};

	const save = (key, order) => {
		try {
			localStorage.setItem(key, JSON.stringify(order));
		} catch {}
	};

	const remove = (key) => {
		try {
			localStorage.removeItem(key);
		} catch {}
	};

	const linksIn = (container) =>
		container
			? [...container.children].filter((el) =>
					el.matches('am-switcher-link[am-section]')
				)
			: [];

	const sortLinks = (container, order) => {
		const links = linksIn(container);

		if (!links.length) {
			return;
		}

		const anchor = links[links.length - 1].nextSibling;
		const rank = (el) => {
			const i = order.indexOf(sectionOf(el));

			return i === -1 ? order.length + links.indexOf(el) : i;
		};

		links
			.slice()
			.sort((a, b) => rank(a) - rank(b))
			.forEach((el) => container.insertBefore(el, anchor));
	};

	// sortable-tree уже загружен ядром панели как ES-модуль; имя файла
	// содержит хэш сборки, поэтому берём адрес из загруженных ресурсов.
	let treeModule = null;

	const loadSortableTree = async () => {
		if (treeModule) {
			return treeModule;
		}

		const entry = performance
			.getEntriesByType('resource')
			.find((e) => /\/vendor\/sortable-tree-[\w-]+\.js(\?|$)/.test(e.name));

		if (!entry) {
			throw new Error('sortable-tree не найден среди загруженных скриптов');
		}

		treeModule = await import(entry.name);

		return treeModule;
	};

	const enhance = (switcher) => {
		if (switcher.dataset[DONE]) {
			return;
		}

		const menu = switcher.querySelector(':scope > .am-c-menu');
		const dropdown = switcher.querySelector('.am-c-dropdown__items');
		const sections = linksIn(menu).map(sectionOf);

		// Только редактор страницы и общих данных.
		if (!sections.includes('settings') || !sections.includes('text')) {
			return;
		}

		switcher.dataset[DONE] = '1';

		const key = STORAGE_PREFIX + [...sections].sort().join('|');
		const defaultOrder = sections.slice();
		const titles = Object.fromEntries(
			linksIn(menu).map((link) => [
				sectionOf(link),
				// Текст ссылки без счётчика файлов.
				[...link.childNodes]
					.filter((n) => n.nodeType === Node.TEXT_NODE)
					.map((n) => n.textContent)
					.join('')
					.trim(),
			])
		);

		const apply = (order) => {
			sortLinks(menu, order);
			sortLinks(dropdown, order);
		};

		const stored = load(key);

		if (stored.length) {
			apply(stored);
		}

		// Кнопка в строке вкладок.
		document.getElementById(MODAL_ID)?.remove();

		const toggle = document.createElement('am-modal-toggle');

		toggle.setAttribute('am-modal', `#${MODAL_ID}`);
		toggle.setAttribute('am-tooltip', TEXT.button);
		toggle.className = 'am-c-menu__item am-tab-order__toggle';
		toggle.innerHTML = '<i class="bi bi-arrow-down-up"></i>';
		menu.appendChild(toggle);

		// Окно со списком.
		const modal = document.createElement('am-modal');

		modal.id = MODAL_ID;
		modal.innerHTML = `
			<am-modal-dialog class="am-c-modal__dialog--small">
				<am-modal-header>${escapeHtml(TEXT.button)}</am-modal-header>
				<am-modal-body>
					<p>${escapeHtml(TEXT.help)}</p>
					<div class="am-tab-order__tree"></div>
				</am-modal-body>
				<am-modal-footer>
					<button type="button" class="am-e-button am-tab-order__reset">${escapeHtml(TEXT.reset)}</button>
					<am-modal-close class="am-e-button am-e-button--primary">${escapeHtml(TEXT.close)}</am-modal-close>
				</am-modal-footer>
			</am-modal-dialog>
		`;
		// Не внутрь строки вкладок: она прилипает к верху (position: sticky;
		// z-index: 50) и создаёт свой слой, из-за чего окно оказывается
		// под другими элементами. В корне панели работает z-index окна.
		(document.querySelector('am-root') || document.body).appendChild(modal);

		const holder = modal.querySelector('.am-tab-order__tree');
		let tree = null;

		const renderLabel = (data) => `
			<span class="am-c-nav__item" data-tab-section="${escapeHtml(data.section)}">
				<span class="am-c-nav__link am-tab-order__label">
					<i class="bi bi-${ICONS[data.section] || 'square'}"></i>
					<span>${escapeHtml(data.title)}</span>
				</span>
			</span>
		`;

		const renderTree = async () => {
			const { SortableTree } = await loadSortableTree();

			tree?.destroy();
			holder.innerHTML = '';

			const current = linksIn(menu).map(sectionOf);

			tree = new SortableTree({
				element: holder,
				nodes: current.map((section) => ({
					data: { section, title: titles[section] || section },
				})),
				styles: TREE_STYLES,
				lockRootLevel: false,
				initCollapseLevel: 1,
				renderLabel,
				// Только перестановка на одном уровне, без вложения.
				confirm: async (moved, parent) => !parent,
				onChange: () => {
					const order = [
						...holder.querySelectorAll('[data-tab-section]'),
					].map((el) => el.dataset.tabSection);

					save(key, order);
					apply(order);
				},
			});
		};

		modal.addEventListener('click', async (event) => {
			if (!event.target.closest('.am-tab-order__reset')) {
				return;
			}

			remove(key);
			apply(defaultOrder);
			await renderTree();
		});

		// Список строится заново при каждом открытии окна.
		toggle.addEventListener('click', () => {
			renderTree().catch((error) => {
				holder.textContent = error.message;
			});
		});
	};

	const scan = (root) => {
		if (root.matches?.('am-switcher')) {
			enhance(root);
		}

		root.querySelectorAll?.('am-switcher').forEach(enhance);
	};

	// Срабатывает раньше, чем am-switcher выбирает вкладку по умолчанию
	// (он делает это в setTimeout), поэтому открывается первая вкладка
	// уже в новом порядке.
	new MutationObserver((mutations) => {
		mutations.forEach((mutation) =>
			mutation.addedNodes.forEach((node) => {
				if (node.nodeType === 1) {
					scan(node);
				}
			})
		);
	}).observe(document.documentElement, { childList: true, subtree: true });

	const style = document.createElement('style');

	style.textContent = `
		.am-tab-order__toggle { cursor: pointer; margin-left: auto; opacity: .6; }
		.am-tab-order__toggle:hover { opacity: 1; }
		.am-tab-order__tree { margin-top: 1rem; }
		.am-tab-order__label { display: flex; align-items: center; gap: .6em; cursor: grab; }
	`;
	document.head.appendChild(style);
})();
