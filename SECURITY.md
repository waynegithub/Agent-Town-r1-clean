# Security policy

The current alpha is for trusted local demonstrations using invented data. Keep the server on 127.0.0.1. Public directories are visible to everyone with access to the server. A restart clears process-local records. The alpha has no authenticated ownership checks or public deletion interface.

## Protect credentials

Never paste a real key into text or a URL. Input checks cover common credential formats and labelled assignments, with no guarantee of detecting every value. Use fictional examples and links without a username, password, query or fragment. If a real credential was shared, stop the instance, revoke or rotate the credential with its provider and check who could access the instance. Restarting only clears the local records.

## Report privately

Use **Security → Report a vulnerability** on the repository that distributed this copy when available. For a private evaluation copy, contact the maintainer through the same private channel that supplied the files. If neither is available, request a private contact channel without including details in the public request.

Include the affected version, environment, expected behavior and a minimal example using only fictional inputs. Remove sensitive data from logs and screenshots. Do not post security details in a public issue, discussion or pull request. Test only in an isolated instance you control.

Maintainers triage reports against the current development version. Earlier snapshots receive no separate maintenance guarantees.
