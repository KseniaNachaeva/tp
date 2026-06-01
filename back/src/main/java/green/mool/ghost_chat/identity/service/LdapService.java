package green.mool.ghost_chat.identity.service;

import green.mool.ghost_chat.config.LdapConfig;
import org.springframework.ldap.support.LdapEncoder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import javax.naming.*;
import javax.naming.directory.*;
import java.util.Hashtable;

@Service
public class LdapService {

    @Autowired
    private LdapConfig ldapConfig;

    private DirContext getContext(String dn, String pass) throws Exception {
        Hashtable<String, String> env = new Hashtable<>();

        env.put(Context.INITIAL_CONTEXT_FACTORY,
                "com.sun.jndi.ldap.LdapCtxFactory");

        env.put(Context.PROVIDER_URL, ldapConfig.getUrl());
        env.put(Context.SECURITY_AUTHENTICATION, "simple");
        env.put(Context.SECURITY_PRINCIPAL, dn);
        env.put(Context.SECURITY_CREDENTIALS, pass);

        return new InitialDirContext(env);
    }

    public Attributes authenticateAndGetUser(String username, String password) {
        DirContext ctx = null;
        NamingEnumeration<SearchResult> results = null;

        try {
            ctx = getContext(
                    ldapConfig.getBindDn(),
                    ldapConfig.getBindPass()
            );

            SearchControls controls = new SearchControls();
            controls.setSearchScope(SearchControls.SUBTREE_SCOPE);

            results = ctx.search(
                    ldapConfig.getBase(),
                    "(sAMAccountName=" + LdapEncoder.filterEncode(username) + ")",
                    controls
            );

            if (!results.hasMore()) {
                return null;
            }

            SearchResult result = results.next();
            String userDn = result.getNameInNamespace();

            getContext(userDn, password);

            return result.getAttributes();

        } catch (Exception e) {
            return null;
        } finally {
            closeQuietly(results);
            closeQuietly(ctx);
        }
    }

    private void closeQuietly(NamingEnumeration<SearchResult> results) {
        if (results == null) {
            return;
        }

        try {
            results.close();
        } catch (Exception ignored) {
        }
    }

    private void closeQuietly(DirContext ctx) {
        if (ctx == null) {
            return;
        }

        try {
            ctx.close();
        } catch (Exception ignored) {
        }
    }
}
