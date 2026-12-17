/**
 * Print the child nodes of a node as a nested list, replacing the list's
 * contents.
 *
 * @param {Node} node
 * @param {HTMLUListElement} ul
 */
export function printXmlTree( node, ul ) {
	ul.replaceChildren();

	for ( const child of node.childNodes ) {
		const li = document.createElement( 'li' );
		li.className = `t${ child.nodeType }`;

		if ( child.nodeType === Node.DOCUMENT_TYPE_NODE ) {
			li.append( 'DOCTYPE: ' );
		}

		const code = document.createElement( 'code' );
		code.textContent =
			child.nodeType === Node.PROCESSING_INSTRUCTION_NODE
				? `#processing-instruction(${ child.nodeName })`
				: child.nodeName;
		li.append( code );

		if ( child.nodeValue ) {
			code.className = 'hasNodeValue';
			const value = document.createElement( 'pre' );
			value.className = 'nodeValue';
			value.textContent = child.nodeValue;
			li.append( value );
		}

		if ( child instanceof Element ) {
			for ( const attribute of child.attributes ) {
				const name = document.createElement( 'code' );
				name.className = 'attribute name';
				name.textContent = attribute.name;
				const value = document.createElement( 'code' );
				value.className = 'attribute value';
				value.textContent = attribute.value;
				const span = document.createElement( 'span' );
				span.className = 't2';
				span.append( name, '="', value, '"' );
				li.append( ' ', span );
			}
		}

		if ( child.hasChildNodes() ) {
			const childList = document.createElement( 'ul' );
			li.append( childList );
			printXmlTree( child, childList );
		}

		ul.append( li );
	}
}
