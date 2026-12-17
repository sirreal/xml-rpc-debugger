<?php
/**
 * Plugin Name:       XML-RPC Debugger
 * Plugin URI:        https://github.com/sirreal/xml-rpc-debugger
 * Description:       Add a Tools page for sending XML-RPC requests to the site and inspecting the responses.
 * Version:           1.0
 * Requires at least: 6.6
 * Author:            Jon Surrell
 * Author URI:        https://profiles.wordpress.org/jonsurrell/
 * License:           GPLv2 or later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 *
 * @package XmlRpcDebugger
 */

namespace XML_RPC_Debugger;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

const SLUG    = 'xml-rpc-debugger';
const VERSION = '1.0';

const DEFAULT_REQUEST = <<<'XML'
<?xml version="1.0"?>
<methodCall>
	<methodName>demo.sayHello</methodName>
	<params></params>
</methodCall>
XML;

/** Set up the plugin. */
function init() {
	static $done = false;
	if ( $done ) {
		return;
	}
	$done = true;

	wp_register_script_module(
		'@xml-rpc-debugger/print-xml-tree',
		plugins_url( 'print-xml-tree.mjs', __FILE__ ),
		array(),
		VERSION
	);

	wp_register_script_module(
		'@xml-rpc-debugger/main',
		plugins_url( 'main.mjs', __FILE__ ),
		array( '@xml-rpc-debugger/print-xml-tree' ),
		VERSION
	);

	add_action(
		'admin_menu',
		function () {
			$page_hook_suffix = add_management_page(
				'XML-RPC Debugger',
				'XML-RPC Debugger',
				'edit_posts',
				SLUG,
				__NAMESPACE__ . '\\print_page'
			);
			if ( ! $page_hook_suffix ) {
				return;
			}

			add_action(
				'admin_enqueue_scripts',
				function ( $hook_suffix ) use ( $page_hook_suffix ) {
					if ( $hook_suffix === $page_hook_suffix ) {
						wp_enqueue_style( SLUG, plugins_url( 'style.css', __FILE__ ), array(), VERSION );
						wp_enqueue_script_module( '@xml-rpc-debugger/main' );
					}
				}
			);
		}
	);
}

/** Print the XML-RPC Debugger page. */
function print_page() {
	$endpoint = site_url( 'xmlrpc.php', 'rpc' );
	?>
<div class="wrap xml-rpc-debugger">
	<h1>XML-RPC Debugger</h1>
	<form id="xmlrpc-form" action="<?php echo esc_url( $endpoint ); ?>">
		<p>
			Endpoint <code><?php echo esc_html( $endpoint ); ?></code>
			<button type="submit" class="button button-primary">Send</button>
		</p>
		<div class="xml-rpc-debugger--grid">
			<div>
				<h2>Request body</h2>
				<textarea
					id="xmlrpc-request"
					autocapitalize="off"
					autocomplete="off"
					spellcheck="false"
					wrap="off"
				><?php echo "\n" . esc_textarea( DEFAULT_REQUEST ); ?></textarea>
				<pre id="xmlrpc-request-error" class="error-holder" hidden></pre>
				<ul id="xmlrpc-request-tree" class="xml-tree"></ul>
			</div>
			<div>
				<h2>Response <a id="xmlrpc-response-link" target="_blank" hidden>Open in new tab</a></h2>
				<pre id="xmlrpc-error" class="error-holder" hidden></pre>
				<ul id="xmlrpc-response" class="xml-tree"></ul>
			</div>
		</div>
		<pre id="xmlrpc-status"></pre>
	</form>
</div>
	<?php
}

add_action( 'init', __NAMESPACE__ . '\\init' );
