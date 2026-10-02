import App from '../../src/app';
import React from 'react';
import { fireEvent, render, waitFor, within } from '@testing-library/react';

const searchIndexResponses = {
  posts: { posts: [{ id: 'post-1', title: 'Hello world', excerpt: '', url: '/hello/' }] },
  authors: { authors: [] },
  tags: { tags: [] },
};

// The entrypoint re-renders the same <App> into the same root when the bootstrap
// script's data-locale changes; `rerender` exercises that same props update.
describe('Sodo Search runtime locale', () => {
  let fetchMock;

  beforeEach(() => {
    fetchMock = vi.fn(async (url) => {
      const [, type] = url.match(/search-index\/(\w+)\//);
      return { json: async () => searchIndexResponses[type] };
    });
    vi.stubGlobal('fetch', fetchMock);
    window.location.hash = '#/search';
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  async function renderOpenSearch(locale) {
    const appRef = React.createRef();
    const props = { adminUrl: 'http://localhost:3000', apiKey: 'key' };
    const utils = render(<App ref={appRef} {...props} locale={locale} />);
    const rerenderApp = (nextLocale) => {
      utils.rerender(<App ref={appRef} {...props} locale={nextLocale} />);
    };

    const popupFrame = await utils.findByTitle('portal-popup');
    const popupDocument = popupFrame.contentDocument;
    const input = await within(popupDocument).findByPlaceholderText(/./);
    await waitFor(() => expect(appRef.current.state.indexComplete).toBe(true));

    return { ...utils, appRef, rerenderApp, popupFrame, popupDocument, input };
  }

  test('keeps the bootstrap locale and follows a runtime change without dropping search state', async () => {
    const { appRef, rerenderApp, popupFrame, popupDocument, input, getByTitle } =
      await renderOpenSearch('en');

    expect(input).toHaveAttribute('placeholder', 'Search posts, tags and authors');

    fireEvent.change(input, { target: { value: 'nothing here' } });
    await within(popupDocument).findByText('No matches found');

    const searchIndex = appRef.current.state.searchIndex;
    const fetchCount = fetchMock.mock.calls.length;

    rerenderApp('fr');

    await within(popupDocument).findByText('Aucun résultat trouvé');
    expect(input).toHaveAttribute(
      'placeholder',
      'Rechercher des articles, des catégories et des auteurs',
    );
    expect(appRef.current.state.dir).toBe('ltr');

    // Same popup frame, same input and query, same populated index: nothing was
    // remounted or fetched again.
    expect(getByTitle('portal-popup')).toBe(popupFrame);
    expect(popupDocument.querySelector('input')).toBe(input);
    expect(input).toHaveValue('nothing here');
    expect(appRef.current.state.showPopup).toBe(true);
    expect(appRef.current.state.searchIndex).toBe(searchIndex);
    expect(appRef.current.state.indexComplete).toBe(true);
    expect(fetchMock.mock.calls.length).toBe(fetchCount);

    // The index built before the change still answers queries.
    fireEvent.change(input, { target: { value: 'hello' } });
    await within(popupDocument).findByText('Articles');

    rerenderApp('en');
    await within(popupDocument).findByText('Posts');
  });
});
