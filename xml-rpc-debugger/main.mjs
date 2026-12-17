import { printXmlTree } from '@xml-rpc-debugger/print-xml-tree';

const form = /** @type {HTMLFormElement} */ (
	document.getElementById( 'xmlrpc-form' )
);
const body = /** @type {HTMLTextAreaElement} */ (
	document.getElementById( 'xmlrpc-request' )
);
const status = /** @type {HTMLPreElement} */ (
	document.getElementById( 'xmlrpc-status' )
);
const tree = /** @type {HTMLUListElement} */ (
	document.getElementById( 'xmlrpc-response' )
);
const error = /** @type {HTMLPreElement} */ (
	document.getElementById( 'xmlrpc-error' )
);
const link = /** @type {HTMLAnchorElement} */ (
	document.getElementById( 'xmlrpc-response-link' )
);

/**
 * Remove whitespace-only text nodes from elements that have element children.
 *
 * @param {Document} doc
 */
function removeWhitespaceText( doc ) {
	const walker = doc.createTreeWalker( doc, NodeFilter.SHOW_TEXT );
	/** @type {Text[]} */
	const remove = [];
	while ( walker.nextNode() ) {
		const text = /** @type {Text} */ ( walker.currentNode );
		if (
			/^[ \t\r\n]*$/.test( text.data ) &&
			text.parentElement?.firstElementChild
		) {
			remove.push( text );
		}
	}
	for ( const text of remove ) {
		text.remove();
	}
}

/**
 * Print the tree of an XML string, or its parse error with the error location.
 *
 * Chromium reports "line L at column C" and Firefox reports
 * "Line Number L, Column C". Both count columns in code points from 1.
 *
 * Chromium inserts a parsererror element, with the message in a div, as the
 * first child of the root element and keeps the nodes parsed before the error,
 * which are printed too. When the input has no root element, Chromium adds
 * html and body elements to hold the parsererror element. Firefox returns
 * the parsererror element as the root element. It contains the message text
 * and a sourcetext element with Firefox's own excerpt.
 *
 * @param {string} text
 * @param {HTMLUListElement} ul
 * @param {HTMLPreElement} errorPre
 * @return {boolean} Whether the XML is well-formed.
 */
function showXml( text, ul, errorPre ) {
	const doc = new DOMParser().parseFromString( text, 'application/xml' );
	const parserError = doc.querySelector( 'parsererror' );
	if ( parserError ) {
		parserError.querySelector( 'sourcetext' )?.remove();
		const message = (
			parserError.querySelector( 'div' )?.textContent ??
			parserError.textContent ??
			''
		).trim();
		let excerpt = '';
		const location = /line (?:number )?(\d+),? (?:at )?column (\d+)/i.exec(
			message,
		);
		if ( location ) {
			const line = text.split( /\r\n?|\n/ )[ Number( location[ 1 ] ) - 1 ];
			if ( line !== undefined ) {
				const caret = Array.from( line )
					.slice( 0, Number( location[ 2 ] ) - 1 )
					.map( ( c ) => ( c === '\t' ? '\t' : ' ' ) )
					.join( '' );
				excerpt = `\n\n${ line }\n${ caret }^`;
			}
		}
		errorPre.textContent = message + excerpt;
		errorPre.hidden = false;
		if ( parserError.parentNode === doc.documentElement ) {
			parserError.remove();
		} else {
			// The browser created the root element to hold the error.
			doc.documentElement.remove();
		}
	} else {
		errorPre.hidden = true;
	}
	removeWhitespaceText( doc );
	printXmlTree( doc, ul );
	collapseArrays( ul );
	return ! parserError;
}

/**
 * Wrap each printed `array` element in an open `<details>` whose summary
 * shows the number of element children of its `data` element.
 *
 * @param {HTMLUListElement} ul
 */
function collapseArrays( ul ) {
	for ( const li of ul.querySelectorAll( 'li.t1' ) ) {
		const name = li.firstElementChild;
		if ( name?.textContent !== 'array' ) {
			continue;
		}
		const data = Array.from(
			li.querySelectorAll( ':scope > ul > li.t1' ),
		).find( ( child ) => child.firstElementChild?.textContent === 'data' );
		const count = data
			? data.querySelectorAll( ':scope > ul > li.t1' ).length
			: 0;

		const summary = document.createElement( 'summary' );
		summary.append( name, ` (${ count })` );
		const details = document.createElement( 'details' );
		details.open = true;
		details.append( summary, ...li.childNodes );
		li.append( details );
	}
}

const requestTree = /** @type {HTMLUListElement} */ (
	document.getElementById( 'xmlrpc-request-tree' )
);
const requestError = /** @type {HTMLPreElement} */ (
	document.getElementById( 'xmlrpc-request-error' )
);
const showRequest = () => showXml( body.value, requestTree, requestError );
body.addEventListener( 'input', showRequest );
showRequest();

body.addEventListener( 'keydown', ( event ) => {
	if ( event.key === 'Enter' && ( event.metaKey || event.ctrlKey ) ) {
		event.preventDefault();
		form.requestSubmit();
	}
} );

form.addEventListener( 'submit', async ( event ) => {
	event.preventDefault();
	status.textContent = 'Sending…';
	tree.replaceChildren();
	error.hidden = true;
	link.hidden = true;

	let res;
	try {
		res = await fetch( form.action, {
			method: 'POST',
			headers: { 'Content-Type': 'text/xml' },
			body: body.value,
			credentials: 'omit',
		} );
	} catch ( e ) {
		status.textContent = String( e );
		return;
	}

	const headers = Array.from(
		res.headers,
		( [ name, value ] ) => `${ name }: ${ value }`,
	);
	status.textContent = [
		`${ res.status } ${ res.statusText }`,
		...headers,
	].join( '\n' );

	const blob = new Blob( [ await res.arrayBuffer() ], { type: 'text/xml' } );
	if ( link.href ) {
		URL.revokeObjectURL( link.href );
	}
	link.href = URL.createObjectURL( blob );
	link.hidden = false;

	const text = await blob.text();
	if ( ! showXml( text, tree, error ) ) {
		error.textContent += `\n\n${ text }`;
	}
} );
