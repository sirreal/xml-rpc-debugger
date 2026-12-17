=== XML-RPC Debugger ===
Contributors: jonsurrell
Tags: xml-rpc, xmlrpc, debug, development
Requires at least: 6.6
Tested up to: 7.2
Stable tag: 1.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Add a Tools page for sending XML-RPC requests to the site and inspecting the responses.

== Description ==

XML-RPC Debugger adds a page under Tools where you can write an XML-RPC request, send it to the site's `xmlrpc.php`, and read the response. The page is available to users who can edit posts.

* The request and the response appear as XML trees. The request tree updates as you type.
* Parse errors show the reported line with a caret under the reported column.
* Each array can be collapsed and shows the number of values it holds.
* The response status and headers appear below the trees, with a link that opens the response body in a new tab.
* Cmd+Enter or Ctrl+Enter sends the request.

Requests are sent without cookies, as an XML-RPC client sends them. Methods that require authentication take a username and password in the request parameters. The page does not store the request: reloading the page restores the default request.

== Screenshots ==

1. The response to a `system.listMethods` request, with the array of method names.

== Contributing ==

Please file issues and pull requests on the [GitHub repository](https://github.com/sirreal/xml-rpc-debugger).

== Changelog ==

= 1.0 =
* Initial release.
